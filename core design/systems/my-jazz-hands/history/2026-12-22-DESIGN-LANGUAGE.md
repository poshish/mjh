# Design language (replaced)

**Replaced on 22 December 2026 by [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).** Kept as a record. The white Melody page described here no longer exists.

---

# Design language

The current reference for how My Jazz Hands looks and behaves. Updated 22 December 2026 after going through both screen recordings again.
It replaces the visual parts of `docs/v3/DESIGN-SYSTEM.md` where they differ; that file's keyboard colours and chord-tone rules still stand.
Longer notes from the first study: `2026-12-20-arena-dsi-design-language.md`.

Sources, local only: `../references/arena-2026-12-20.mov` (are.na) and `../references/dsi-2026-12-20.mov` (Design Systems International).
Times below are minutes:seconds in the recording. We borrow principles, not their logos, typefaces, layouts or images.

## What the recordings show

| Seen | Where | What we take |
|---|---|---|
| A white bar wipes in from the left behind a hovered menu word, which turns black; it wipes away again | DSI 0:07-0:10 | Our one hover movement, for links that take you somewhere |
| The header wipe starts at the left column and runs across all three | DSI 0:09 | Movement follows the grid and has a direction |
| One very large line, tiny labels, almost nothing between | DSI 0:07, 1:17 | One size jump per screen |
| Fact rows: a small mono capital label above a plain value, on the page's columns | DSI 1:18 | Status is a row of label and value, not badges |
| The page's columns stay visible as faint vertical lines | DSI throughout | Hairlines divide areas; boxes do not |
| Selected option: a small light square on a thin track beside the word | are.na 0:15-0:18, 2:00 | Our marker for "this one is on" |
| Changing view keeps the header and options exactly in place; only the content below changes | are.na 0:15-0:18 | Controls never move when state changes |
| Empty outlined frames hold the layout while content loads | are.na 0:16 | Reserve the space; no jumping |
| Path as `Are.na / Name`, parent grey, current white | are.na throughout | `My Jazz Hands / All the Things You Are` |
| Flat dark rows for names with a count; colour only where it carries meaning | are.na 2:00 | Rows on hairlines; colour is information |

The first study said are.na marks one row green as "special". In the owner's own index four rows are green and one is red, so colour there marks a
category of channel. are.na uses green for open and red for private channels, but the recording itself does not say so.

## Rules

1. **One big thing.** Each screen has one large text: the current chord. Everything else is 12, 16 or 21 px.
2. **Hairlines, not boxes.** Separate with a 1 px line and space. No cards inside cards. Corners are square (2 px at most).
3. **Colour is information.**
   - lime: now (playhead, Play). Nothing else is lime.
   - pink: the melody, on keys, in the chart and on its button.
   - chord-tone colours: on keys only.
   - Melody page: amber needs you, green checked, red problem. Always with a sign as well (`?` `✓` `!`).
4. **One of several:** a 6 px square before the active word, which also turns bold and full contrast. **On or off:** a filled button.
5. **One hover movement:** the wipe, 160 ms, for links to another place. Other controls only change shade. Nothing moves when the system asks for reduced motion.
6. **Controls stay put.** Turning something on never pushes other controls to a new line.
7. **Label and value.** Mono capitals 12 px grey, value 16 px below.
8. **Words.** Short and plain. Say what a thing is and what to do next. No explanations of how the app works on the main screen.
9. **Same skeleton, two grounds.** Practice is black, because lit keys are the content. Melody is white, because printed music is. Type, path, markers and wipe are the same.

## Values

| | Practice | Melody |
|---|---|---|
| ground / text | `#0A0A0A` / `#F2F2F2` | `#FFFFFF` / `#0A0A0A` |
| quiet text | `#8F8F8F` (6.1:1) | `#595959` (7.0:1) |
| hairline | `#2E2E2E`, stronger `#636363` | `#D9D9D9`, stronger `#0A0A0A` |
| control fill | `#1C1C1C` | `#F1F1F1` |
| large text | chord, 64 px | chord, 64 px |

Type: Atkinson Hyperlegible Next, with Atkinson Hyperlegible Mono for labels and numbers. Column gap 20 px. Touch height 40 px or more.

## Check before calling it done
Look at 1440, 1000, 620 and 390 px. Nothing overlaps or runs off the side. The melody can be picked out on the keyboard from arm's length.
Cover the colours: the signs and words alone still tell you the state.

## Not done yet
The level selector still shows a dotted "generic" badge, and the chart's current and next chord still use boxes. Both predate these rules.
