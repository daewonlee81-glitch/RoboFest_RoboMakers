# 보틀스모 예제 프로그램을 BS Robot 도면에 넣는 도구 (한 번 쓰고 보관).
#   python3 tools/make_bs_example.py <원본 BS.ldr> "classes/bottlesumo/BS Robot.ldr" [FWD=300 SPIN=110 ...]
#   원본 도면의 프로그램·경기장 줄을 보틀스모 예제(3초 대기 → 가장자리 피하기 · 병 찾아 밀기)로 바꿔 씁니다.
import base64, json, re, sys, itertools
src, dst = sys.argv[1], sys.argv[2]
P = dict(EDGE=30, SEE=1900, FWD=300, SPIN=110, BACK=-120, T0=100, T1=200, ROAM=0.9)
P.update({k: float(v) for k, v in (a.split('=') for a in sys.argv[3:])})
_n = itertools.count(1)
def bid(): return 'bs%03d' % next(_n)
def num(v): return {"shadow": {"type": "math_number", "id": bid(), "fields": {"NUM": v}}}
def blk(type, fields=None, inputs=None, extra=None, nxt=None):
    b = {"type": type, "id": bid()}
    if fields: b["fields"] = fields
    if extra: b["extraState"] = extra
    if inputs: b["inputs"] = inputs
    if nxt: b["next"] = {"block": nxt}
    return b
def chain(*bs):
    for a, b in zip(bs, bs[1:]): a["next"] = {"block": b}
    return bs[0]
def refl(port): return blk("rm_color_value", {"PORT": port, "WHAT": "reflection"})
def lt(a, v): return blk("logic_compare", {"OP": "LT"}, {"A": {"block": a}, "B": num(v)})
edge = blk("logic_operation", {"OP": "OR"}, {"A": {"block": lt(refl("B"), P['EDGE'])}, "B": {"block": lt(refl("C"), P['EDGE'])}})
see = lt(blk("rm_ultra_distance", {"PORT": "D"}), P['SEE'])
drive = lambda s, t: blk("rm_drive_drive", None, {"SPEED": num(s), "TURN": num(t)})
rnd = blk("math_random_int", None, {"FROM": num(P['T0']), "TO": num(P['T1'])})
do_edge = chain(blk("rm_drive_stop"), blk("rm_drive_straight", None, {"DIST": num(P['BACK'])}), blk("rm_drive_turn", None, {"ANGLE": {"block": rnd, "shadow": num(130)["shadow"]}}), blk("rm_timer_reset"))
roam = lt(blk("rm_timer_value"), P['ROAM'])
iff = blk("controls_if", None, {"IF0": {"block": edge}, "DO0": {"block": do_edge}, "IF1": {"block": roam}, "DO1": {"block": drive(P['FWD'], 0)}, "IF2": {"block": see}, "DO2": {"block": drive(P['FWD'], 0)}, "ELSE": {"block": drive(0, P['SPIN'])}}, {"elseIfCount": 2, "hasElse": True})
loop = blk("rm_forever", None, {"DO": {"block": chain(iff, blk("rm_wait", None, {"SEC": num(0.01)}))}})
start = chain(blk("rm_start"), blk("rm_wait", None, {"SEC": num(3)}), loop)
start["x"], start["y"] = 40, 40
prog = {"blocks": {"languageVersion": 0, "blocks": [start]}}
b64 = lambda o: base64.b64encode(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode()).decode()
out = []
for line in open(src, encoding='utf-8').read().splitlines():
    if line.startswith('0 !MSCAD program '): line = '0 !MSCAD program ' + b64(prog)
    elif line.startswith('0 !MSCAD sim '): line = '0 !MSCAD sim ' + b64({"mat": "bs27_tt"})
    elif line == '0 CUP': line = '0 BS Robot'
    elif line == '0 Name: CUP.ldr': line = '0 Name: BS Robot.ldr'
    elif line == '0 !MSCAD note CUP': line = '0 !MSCAD note BottleSumo'
    out.append(line)
open(dst, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('ok', len(out))
