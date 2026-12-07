#!/usr/bin/env python3
"""Robofest 시뮬레이터 — 로보메이커스 캐드(mindstorms-cad)에서 엔진 파일을 다시 가져오는 빌드 스크립트.

    python3 tools/sync_from_cad.py ../mindstorms-cad            # 가져오기 + index.html 다시 만들기
    python3 tools/sync_from_cad.py ../mindstorms-cad --check    # 바꾸지 않고 다른 파일만 알려 줌 (다르면 종료 코드 1)
    python3 tools/sync_from_cad.py ../mindstorms-cad --dry-run  # 무엇을 할지만 보여 줌

안전 장치
  · 아래 목록(COPY · COPY_DIRS)에 적힌 파일만 다룹니다. 목록에 없는 파일은 읽지도 쓰지도 지우지도 않습니다.
  · 캐드 폴더(원본)는 읽기만 합니다. 이 저장소 밖에는 아무것도 쓰지 않습니다.
  · 원본과 대상이 같은 폴더이거나 서로의 안에 있으면 멈춥니다.
  · 심볼릭 링크, 폴더를 벗어나는 경로(..)는 거부합니다.
  · 먼저 전부 확인한 뒤(원본 파일이 모두 있는지, index.html 변환이 맞는지) 쓰기 시작합니다. 하나라도 틀리면 아무것도 바꾸지 않습니다.
  · 쓸 자리도 먼저 전부 확인합니다. 파일은 모두 임시 파일에 쓴 뒤 한꺼번에 이름을 바꿔 넣습니다(쓰다 멈춰도 반쯤 쓴 파일이 남지 않음).
  · 이 저장소에만 있는 파일(robofest.js, README.md, tests/, tools/ …)은 건드리지 않습니다.
  · 외부 명령을 하나도 실행하지 않고(git 도 실행하지 않음), 네트워크를 쓰지 않습니다.
  · 아무것도 지우지 않습니다. 캐드에서 없어진 수업 도면은 이 저장소에 남으니 필요하면 손으로 지우세요.
"""
from __future__ import annotations

import argparse
import contextlib
import os
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent

# 그대로 가져오는 파일 (한 글자도 고치지 않음)
COPY = [
    "vendor/blockly_compressed.js", "vendor/blocks_compressed.js", "vendor/javascript_compressed.js", "vendor/python_compressed.js",
    "blockly_msgs.js", "jszip.min.js", "data.js", "app.js", "wordblock-sync.js", "classes.js", "fixes.js",
    "simports.js", "umc.js", "rfmodels.js", "rfmodels.json", "simsave.js", "simsplit.js", "rfguide.js",
    "vendor/rapier.js", "vendor/RAPIER_LICENSE.txt", "vendor/mpycross.js", "vendor/MPYCROSS_LICENSE.txt",
    "vcc.html", "logo.png",
]
# 폴더째 가져오는 수업 도면 (.ldr 만)
COPY_DIRS = {
    "classes/robofest27": (".ldr",), "classes/UMC 예제": (".ldr",),
    "vendor/media": (".svg", ".png", ".cur"),  # 블록 편집기 그림
}
# index.html 에서 빼는 스크립트 (독립판에 넣지 않는 기능)
DROP_SCRIPTS = {
    "axes.js", "backup.js", "cadx.js", "huskylens.js", "cadmech.js", "othelloai.js", "line2.js", "trainmodel.js",
    "vla.js", "bc.js", "vlaviz.js", "nnviz.js", "real.js", "overcam.js",
}
# 독립판 전용 스크립트 (이 저장소에만 있는 파일): 맨 앞(app.js 보다 먼저) · 맨 끝
OWN_FIRST = ["robofest-pre.js"]
OWN_SCRIPTS = ["bottlesumo.js", "rfclass.js", "robofest.js"]
OWN_OTHER = ["vccclass.js"]  # vcc.html 에 넣는 수업용 도구  # bottlesumo.js = BottleSumo 경기장 · rfclass.js = 수업용 도구(측정 연습, 모의 대회 타이머)
TITLE_OLD = ("<title>로보메이커스 캐드 · RoboMakers CAD</title>", "<title>로보메이커스 캐드</title>")
TITLE_NEW = ("<title>Robofest 시뮬레이터 · RoboMakers</title>", "<title>Robofest 시뮬레이터</title>")
MAX_FILE = 64 * 1024 * 1024  # 이보다 큰 파일은 잘못된 것으로 보고 멈춤


class Stop(Exception):
    pass


def safe_rel(rel: str) -> Path:
    p = Path(rel)
    if p.is_absolute() or ".." in p.parts or not p.parts:
        raise Stop(f"잘못된 경로: {rel}")
    return p


def inside(root: Path, p: Path) -> Path:
    """p 가 (링크를 풀어도) root 안에 있을 때만 돌려줌."""
    rp = p.resolve()
    if rp != root and root not in rp.parents:
        raise Stop(f"폴더 밖을 가리킴: {p}")
    return rp


def read_src(src: Path, rel: str) -> bytes:
    p = src / safe_rel(rel)
    if p.is_symlink() or any(q.is_symlink() for q in p.parents if src in q.parents or q == src):
        raise Stop(f"심볼릭 링크는 가져오지 않습니다: {rel}")
    inside(src, p)
    if not p.is_file():
        raise Stop(f"원본에 파일이 없습니다: {rel}")
    if p.stat().st_size > MAX_FILE:
        raise Stop(f"파일이 너무 큽니다: {rel}")
    return p.read_bytes()


def build_index(html: str) -> str:
    """캐드 index.html → 독립판 index.html. 바꿀 자리를 못 찾으면 멈춤(조용히 틀린 파일을 만들지 않음)."""
    for old, new in zip(TITLE_OLD, TITLE_NEW):
        if html.count(old) != 1:
            raise Stop(f"index.html 에서 제목을 못 찾음: {old}")
        html = html.replace(old, new)
    tag = re.compile(r'<script src="([^"?]+)(\?[^"]*)?"></script>\n?')
    seen, dropped = [], []

    def sub(m):
        name = m.group(1)
        seen.append(name)
        if name in DROP_SCRIPTS:
            dropped.append(name)
            return ""
        return m.group(0)

    html = tag.sub(sub, html)
    missing = DROP_SCRIPTS - set(dropped)
    if missing:
        raise Stop(f"index.html 에 없는 스크립트(목록을 고치세요): {sorted(missing)}")
    known = set(COPY) | DROP_SCRIPTS
    unknown = [s for s in seen if s not in known]
    if unknown:
        raise Stop("캐드에 새 스크립트가 생겼습니다. tools/sync_from_cad.py 의 COPY(가져오기) 또는 DROP_SCRIPTS(빼기)에 넣으세요: " + ", ".join(unknown))
    own = "".join(f'<script src="{s}"></script>\n' for s in OWN_SCRIPTS)
    if html.count("</html>") != 1:
        raise Stop("index.html 끝(</html>)을 못 찾음")
    first = "".join(f'<script src="{s}"></script>\n' for s in OWN_FIRST)
    m = tag.search(html)
    if not m:
        raise Stop("index.html 에 스크립트가 없음")
    html = html[:m.start()] + first + html[m.start():]
    head, tail = html.rsplit("</html>", 1)
    return head.rstrip("\n") + "\n" + own + "\n</html>" + tail


def check_dst(rel: str) -> Path:
    """쓸 자리 확인: 이 저장소 안이고, 가는 길에 심볼릭 링크가 없고, 파일 자리에 폴더·링크가 없어야 함."""
    dst = HERE / safe_rel(rel)
    q = dst
    while q != HERE:
        if q.is_symlink():
            raise Stop(f"대상이 심볼릭 링크입니다: {q.relative_to(HERE)}")
        if q != dst and q.exists() and not q.is_dir():
            raise Stop(f"폴더 자리에 파일이 있습니다: {q.relative_to(HERE)}")
        q = q.parent
    if dst.exists() and not dst.is_file():
        raise Stop(f"파일 자리에 폴더가 있습니다: {rel}")
    return dst


def write_all(files: dict[str, bytes], changed: list[str]):
    """바뀐 파일을 모두 임시 파일로 먼저 쓴 뒤, 전부 성공하면 한꺼번에 이름을 바꿔 넣는다."""
    dsts = {rel: check_dst(rel) for rel in changed}  # 하나라도 틀리면 여기서 멈춤 (아직 아무것도 안 씀)
    staged: list[tuple[str, Path]] = []
    made_dirs: list[Path] = []
    try:
        for rel, dst in dsts.items():
            d = dst.parent
            new = []
            while not d.exists():
                new.append(d); d = d.parent
            for nd in reversed(new):
                nd.mkdir(); made_dirs.append(nd)
            fd, tmp = tempfile.mkstemp(dir=str(dst.parent), prefix=".sync-")
            staged.append((tmp, dst))
            with os.fdopen(fd, "wb") as f:
                f.write(files[rel])
            os.chmod(tmp, 0o644)
    except BaseException:
        for tmp, _ in staged:
            with contextlib.suppress(OSError):
                os.unlink(tmp)
        for nd in reversed(made_dirs):
            with contextlib.suppress(OSError):
                nd.rmdir()
        raise
    for tmp, dst in staged:
        os.replace(tmp, dst)


def cad_version(src: Path) -> str:
    """캐드 저장소의 커밋 번호. git 을 실행하지 않고 .git 안의 글자 파일만 읽는다(저장소 설정에 든 명령이 실행될 일이 없음)."""
    sha = re.compile(r"[0-9a-f]{40}")
    try:
        g = src / ".git"
        if g.is_symlink() or not g.is_dir():
            return "unknown"
        head = (g / "HEAD").read_text(encoding="ascii", errors="replace")[:200].strip()
        if sha.fullmatch(head):
            return head
        m = re.fullmatch(r"ref: (refs/heads/[A-Za-z0-9._/-]{1,100})", head)
        if not m or ".." in m.group(1):
            return "unknown"
        ref = g / m.group(1)
        if ref.is_file() and not ref.is_symlink():
            v = ref.read_text(encoding="ascii", errors="replace")[:100].strip()
            return v if sha.fullmatch(v) else "unknown"
        packed = g / "packed-refs"
        if packed.is_file() and not packed.is_symlink() and packed.stat().st_size < 8 * 1024 * 1024:
            for line in packed.read_text(encoding="ascii", errors="replace").splitlines():
                parts = line.split(" ")
                if len(parts) == 2 and parts[1] == m.group(1) and sha.fullmatch(parts[0]):
                    return parts[0]
    except OSError:
        pass
    return "unknown"


VCC_TAG = '<script src="vccclass.js"></script>\n'


def build_vcc(html: str) -> str:
    """캐드 vcc.html → 독립판 vcc.html: 끝(</body>) 앞에 수업용 도구 스크립트(vccclass.js) 한 줄만 넣음."""
    if VCC_TAG.strip() in html:
        return html
    i = html.rfind("</body>")
    if i < 0:
        raise Stop("vcc.html 끝(</body>)을 못 찾음")
    return html[:i] + VCC_TAG + html[i:]


def plan(src: Path) -> dict[str, bytes]:
    """쓸 파일 전부를 메모리에 먼저 만든다 (여기서 틀리면 아무것도 쓰지 않음)."""
    out: dict[str, bytes] = {}
    for rel in COPY:
        out[rel] = read_src(src, rel)
    for d, exts in COPY_DIRS.items():
        dp = src / safe_rel(d)
        if dp.is_symlink() or not dp.is_dir():
            raise Stop(f"원본에 폴더가 없습니다: {d}")
        inside(src, dp)
        names = sorted(n for n in os.listdir(dp) if n.lower().endswith(exts))
        if not names:
            raise Stop(f"폴더가 비어 있습니다: {d}")
        for n in names:
            if "/" in n or "\\" in n or n.startswith("."):
                raise Stop(f"잘못된 파일 이름: {d}/{n}")
            out[f"{d}/{n}"] = read_src(src, f"{d}/{n}")
    try:
        html = read_src(src, "index.html").decode("utf-8")
    except UnicodeDecodeError:
        raise Stop("index.html 이 UTF-8 이 아닙니다")
    out["index.html"] = build_index(html).encode("utf-8")
    try:
        out["vcc.html"] = build_vcc(out["vcc.html"].decode("utf-8")).encode("utf-8")
    except UnicodeDecodeError:
        raise Stop("vcc.html 이 UTF-8 이 아닙니다")
    for s in OWN_FIRST + OWN_SCRIPTS + OWN_OTHER:
        if not (HERE / s).is_file():
            raise Stop(f"이 저장소에 {s} 가 없습니다")
    out["CAD_VERSION"] = (cad_version(src) + "\n").encode()
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="mindstorms-cad 에서 Robofest 시뮬레이터 엔진 파일을 가져옵니다.")
    ap.add_argument("cad", help="mindstorms-cad 저장소 폴더")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--check", action="store_true", help="바꾸지 않고 비교만 (다르면 종료 코드 1)")
    g.add_argument("--dry-run", action="store_true", help="무엇을 바꿀지만 보여 줌")
    a = ap.parse_args(argv)
    try:
        src = Path(a.cad).resolve()
        if not src.is_dir():
            raise Stop(f"폴더가 아닙니다: {a.cad}")
        if src == HERE or HERE in src.parents or src in HERE.parents:
            raise Stop("캐드 폴더와 이 저장소가 같거나 서로의 안에 있습니다")
        if not (src / "app.js").is_file() or not (src / "umc.js").is_file():
            raise Stop("mindstorms-cad 저장소가 아닌 것 같습니다 (app.js · umc.js 없음)")
        files = plan(src)
        changed = []
        for rel, data in files.items():
            dst = HERE / safe_rel(rel)
            old = dst.read_bytes() if dst.is_file() and not dst.is_symlink() else None
            if old != data:
                if rel == "CAD_VERSION" and a.check:
                    continue
                changed.append(rel)
        if a.check or a.dry_run:
            for rel in changed:
                print(("다름: " if a.check else "바꿀 파일: ") + rel)
            print(f"{len(files)}개 중 {len(changed)}개 다름" if changed else f"{len(files)}개 모두 같음")
            return 1 if (a.check and changed) else 0
        try:
            write_all(files, changed)
        except OSError as e:
            raise Stop(f"쓰기 실패: {e}")
        for rel in changed:
            print("가져옴: " + rel)
        print(f"완료 — {len(files)}개 중 {len(changed)}개 바뀜 · 캐드 {files['CAD_VERSION'].decode().strip()[:7]}")
        print("다음: python3 tests/run.py 로 확인하세요.")
        return 0
    except Stop as e:
        print("멈춤: " + str(e), file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
