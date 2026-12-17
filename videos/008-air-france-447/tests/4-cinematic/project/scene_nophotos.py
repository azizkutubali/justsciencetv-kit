"""Test 4 for the AF447 comparison: cinematic-film, 'night' look, drawn cards / counters / stamps, no photos.
One camera over one board; every item lands on its spoken word."""
from engine import BigText, Card, Counter, Film, PenMark, Route, Stamp, XMarker, TEAL, HILITE, RED, WHITE

AMBER = (244, 168, 52)
XA, XB, XC, XD = 0, 9000, 18000, 27000
MID = (XA + XD) / 2


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="night")

    # 1  02:10, then the Atlantic crossing, then the speed reading lost
    film.add(BigText("02:10", XA, -250, 1150, L(1) - 0.05, rgb=WHITE, type_on=0.55, shadow=True, grunge=False))
    film.add(BigText("UTC", XA + 1950, -60, 330, W(1, "morning") - 0.2, rgb=AMBER, grunge=False))
    film.add(XMarker(XA - 3300, 1500, "RIO", W(1, "atlantic") - 0.6, side="left", label_size=170))
    film.add(XMarker(XA + 3300, 1500, "PARIS", W(1, "atlantic") - 0.3, side="right", label_size=170))
    film.add(Route((XA - 3300, 1500), (XA + 3300, 1500), t_in=W(1, "atlantic") - 0.4, dur=1.6, bend=-0.22, width=22))
    film.add(Stamp("SPEED LOST", XA, 1750, size=420, rot=-4.0, t_in=W(1, "speed") - 0.1, rgb=RED))

    # 2  four minutes, 228 people
    film.add(Counter(XB - 2600, 150, 1000, 4, W(2, "four") - 0.1, dur=0.9, suffix=" MIN", caption="LATER", rgb=WHITE))
    film.add(Counter(XB + 2600, 150, 1000, 228, W(2, "two") - 0.1, dur=1.7, caption="PEOPLE ON BOARD", rgb=AMBER))

    # 3  hard to believe
    film.add(BigText("HARD TO BELIEVE", XB, 1850, 420, W(3, "hard") - 0.2, rgb=WHITE, bar=HILITE, bar_h=0.92, grunge=False))

    # 4  no engine failed, no wing broke
    film.add(Card(XC - 2300, -150, 3200, 1800, W(4, "engine") - 0.2, title="ENGINES", lines=["No failure"], accent=TEAL, title_size=330, body_size=190))
    film.add(Card(XC + 2300, -150, 3200, 1800, W(4, "wing") - 0.2, title="WINGS", lines=["No break"], accent=TEAL, title_size=330, body_size=190))

    # 5  the storm did not tear the plane apart
    film.add(Stamp("NOT TORN APART", XC, 1500, size=480, rot=-3.0, t_in=W(5, "tear") - 0.15, rgb=RED))

    # 6  the question
    film.add(BigText("HOW?", XD, -100, 1500, L(6) + 0.05, rgb=WHITE, type_on=0.4, grunge=False))
    film.add(PenMark("underline", XD, 700, 3600, 120, t_in=W(6, "fall") - 0.2, dur=0.6, width=44, rgb=AMBER))

    # camera: one move per line, a whip between clusters, a final pull-back over the whole board
    film.shot(0.0, XA, -250, 0.58)
    film.shot(L(1) + 0.9, XA, 150, 0.50)
    film.shot(W(1, "speed") + 0.2, XA, 700, 0.55)
    film.shot(E(1) + 0.2, XA + 300, 600, 0.52)
    film.shot(L(2) - 0.15, XB, 150, 0.46)
    film.shot(W(2, "two") + 0.8, XB, 150, 0.50)
    film.shot(L(3) + 0.4, XB, 1000, 0.50, rot=-0.4)
    film.shot(L(4) - 0.1, XC, 0, 0.42)
    film.shot(W(4, "wing") + 0.6, XC, 0, 0.45, rot=0.4)
    film.shot(L(5) + 0.3, XC, 500, 0.45)
    film.shot(L(6) - 0.1, XD, 200, 0.42)
    film.shot(L(6) + 1.2, XD, 300, 0.50)
    film.shot(film.duration - 1.2, XD, 300, 0.50)
    film.shot(film.duration, MID, 100, 0.12, radius=30000, strength=0.1)
    return film
