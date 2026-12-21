#!/usr/bin/env python3
"""Give every Mermaid diagram the app's theme (submission/THEME.md): the init line and the class colours."""
import glob
import json
import re

# Mermaid blanks any themeVariables value that contains a hyphen, so no -apple-system or sans-serif here.
FONT = "Atlassian Sans, Segoe UI, Helvetica Neue, Helvetica, Arial"
INK, SUBTLE, LINE, PAGE, SUNKEN, BORDER = "#292A2E", "#505258", "#6B6E76", "#FFFFFF", "#F8F8F8", "#DDDEE1"
BLUE, BLUE_TINT, PURPLE, PURPLE_TINT, GREEN, GREEN_TINT = "#1868DB", "#E9F2FE", "#AF59E1", "#F8EEFE", "#6A9A23", "#EFFFD6"
V = {
    "background": PAGE, "fontFamily": FONT, "fontSize": "15px",
    "primaryColor": SUNKEN, "primaryTextColor": INK, "primaryBorderColor": LINE,
    "secondaryColor": BLUE_TINT, "secondaryTextColor": INK, "secondaryBorderColor": BLUE,
    "tertiaryColor": PAGE, "tertiaryTextColor": INK, "tertiaryBorderColor": BORDER,
    "lineColor": LINE, "textColor": INK, "edgeLabelBackground": PAGE,
    "clusterBkg": PAGE, "clusterBorder": BORDER, "titleColor": INK,
    # sequence diagrams: message text sits on the page itself, so it must read on GitHub's light and dark pages
    "actorBkg": BLUE_TINT, "actorBorder": BLUE, "actorTextColor": INK, "signalColor": LINE, "signalTextColor": LINE,
    "labelBoxBkgColor": SUNKEN, "labelBoxBorderColor": LINE, "labelTextColor": INK, "loopTextColor": LINE,
    "noteBkgColor": GREEN_TINT, "noteBorderColor": GREEN, "noteTextColor": INK, "sequenceNumberColor": PAGE,
    # state diagrams
    "transitionColor": LINE, "transitionLabelColor": INK, "stateLabelColor": INK,
}
INIT = "%%{init: " + json.dumps({"look": "classic", "theme": "base", "themeVariables": V}).replace('"', "'") + "}%%\n"
CLASSES = {
    "person": f"fill:{BLUE_TINT},stroke:{BLUE},color:{INK},rx:8px,ry:8px", "app": f"fill:{SUNKEN},stroke:{LINE},color:{INK},rx:8px,ry:8px",
    "search": f"fill:{PURPLE_TINT},stroke:{PURPLE},stroke-width:2px,color:{INK},rx:8px,ry:8px", "published": f"fill:{GREEN_TINT},stroke:{GREEN},color:{INK},rx:8px,ry:8px",
}


def theme(src):
    src = re.sub(r"^%%\{init:.*\}%%\n", "", src)
    ind = "    "
    drop = lambda s: re.sub(r"^ *(classDef|class) .*\n?", "", s, flags=re.M).rstrip("\n") + "\n"
    if "makes one search task" in src:
        use = {"person": "A,C,D,F", "app": "B", "search": "E", "published": "G"}
    elif 'subgraph FORGE' in src:
        use = {"person": "EXT,OFF,REQ,UI", "app": "ACT,PREP,LLM,KVS,ROVO,ISSUE", "published": "ROOM"}
    elif src.startswith("stateDiagram"):
        use = {"app": "Clarify,Search,Done", "search": "Shared", "published": "Published"}
    else:
        return INIT + src
    out = drop(src)
    out += "".join(f"{ind}classDef {k} {CLASSES[k]}\n" for k in use) + "".join(f"{ind}class {v} {k}\n" for k, v in use.items())
    return INIT + out


for f in ["README.md", "USAGE-E2E.md", *glob.glob("submission/*.md")]:
    s = open(f).read()
    n = re.sub(r"```mermaid\n(.*?)```", lambda m: "```mermaid\n" + theme(m.group(1)) + "```", s, flags=re.S)
    if n != s:
        open(f, "w").write(n)
        print(f)
for f in glob.glob("submission/d*/*.mmd"):
    s = open(f).read()
    n = theme(s)
    if n != s:
        open(f, "w").write(n)
        print(f)
