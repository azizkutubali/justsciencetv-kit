"""Test 4 (second version): cinematic-film with 7 licensed Commons photos (see credits.md).
Anything not from this flight is labelled ILLUSTRATION on screen. One camera over one board."""
from engine import BigText, Counter, Film, PenMark, Print, Stamp, HILITE, RED, WHITE

AMBER = (244, 168, 52)
XA, XB, XC, XD, XE = 0, 10800, 18800, 26300, 33300


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="charcoal")

    # 1  02:10, the aircraft, then the sensor that lost the speed
    film.add(BigText("02:10 UTC", XA, -1500, 800, L(1) - 0.05, rgb=WHITE, type_on=0.6, grunge=False))
    film.add(Print("P01", XA, 300, 4600, rot=-1.0, t_in=W(1, "morning") - 0.1, label="THIS AIRCRAFT, F-GZCP, IN 2008", label_t=W(1, "atlantic")))
    film.add(Print("P03", XA + 5200, 400, 2900, rot=1.5, t_in=W(1, "airliner") - 0.2, label="ILLUSTRATION: PITOT TUBE, A320NEO", label_t=W(1, "airliner") + 0.1))
    film.add(Stamp("SPEED LOST", XA + 5200, 700, size=440, rot=-6.0, t_in=W(1, "speed") - 0.1, rgb=RED))

    # 2-3  four minutes, 228 people
    film.add(Counter(XB - 2300, 0, 1000, 4, W(2, "four") - 0.1, dur=0.9, suffix=" MIN", caption="LATER", rgb=WHITE))
    film.add(Counter(XB + 2300, 0, 1000, 228, W(2, "two") - 0.1, dur=1.7, caption="PEOPLE ON BOARD", rgb=AMBER))
    film.add(BigText("HARD TO BELIEVE", XB, 1700, 420, W(3, "hard") - 0.2, rgb=(34, 30, 26), bar=HILITE, bar_h=0.92, grunge=False))

    # 4  no engine failed, no wing broke
    film.add(Print("P05", XC - 2100, 0, 2700, rot=-1.5, t_in=W(4, "engine") - 0.3, label="ILLUSTRATION: A330 ENGINE", label_t=W(4, "engine")))
    film.add(Stamp("NO FAILURE", XC - 2100, 500, size=400, rot=-5.0, t_in=W(4, "failed") - 0.05, rgb=RED))
    film.add(Print("P06", XC + 2100, 0, 3700, rot=1.2, t_in=W(4, "wing") - 0.3, label="ILLUSTRATION: ANOTHER AIRLINER", label_t=W(4, "wing")))
    film.add(Stamp("NO BREAK", XC + 2100, 500, size=400, rot=4.0, t_in=W(4, "broke") - 0.05, rgb=RED))

    # 5  the storm did not tear it apart
    film.add(Print("P02", XD - 2200, 0, 3300, rot=-1.0, t_in=L(5) - 0.1, label="NOAA SATELLITE, 1 JUNE 2009", label_t=L(5) + 0.2))
    film.add(Print("P07", XD + 2100, 0, 3100, rot=1.4, t_in=W(5, "storm") + 0.1, label="ILLUSTRATION: STORM CLOUD", label_t=W(5, "storm") + 0.3))
    film.add(Stamp("NOT TORN APART", XD, 800, size=520, rot=-3.0, t_in=W(5, "tear") - 0.1, rgb=RED))

    # 6  the question, over a cockpit
    film.add(Print("P04", XE, 600, 3000, rot=-0.6, t_in=L(6) - 0.2, label="ILLUSTRATION: A330 COCKPIT", label_t=L(6) + 0.2))
    film.add(BigText("HOW?", XE, -900, 1000, W(6, "how") + 0.1, rgb=WHITE, type_on=0.35, grunge=False))
    film.add(PenMark("underline", XE, -700, 2600, 100, t_in=W(6, "fall") - 0.2, dur=0.6, width=40, rgb=AMBER))

    # camera; centres sit low so pictures stay above the caption band
    film.shot(0.0, XA, -1300, 0.62)
    film.shot(W(1, "morning") + 0.6, XA, 300, 0.52)
    film.shot(W(1, "atlantic") + 0.7, XA + 200, 650, 0.56)
    film.shot(W(1, "speed") + 0.2, XA + 5000, 900, 0.64)
    film.shot(E(1) + 0.1, XA + 5200, 900, 0.68)
    film.shot(L(2), XB - 700, 450, 0.46)
    film.shot(W(2, "two") + 0.8, XB + 500, 450, 0.50)
    film.shot(L(3) + 0.4, XB, 1150, 0.50, rot=-0.4)
    film.shot(E(3) + 0.05, XB + 100, 1150, 0.50, rot=-0.4)
    film.shot(W(4, "engine") - 0.05, XC - 1900, 550, 0.62)
    film.shot(W(4, "wing") + 0.5, XC + 900, 550, 0.50, rot=0.4)
    film.shot(E(4), XC, 550, 0.45)
    film.shot(L(5) + 0.4, XD - 1400, 600, 0.55)
    film.shot(W(5, "tear") + 0.2, XD, 600, 0.46)
    film.shot(E(5) + 0.05, XD + 300, 600, 0.47)
    film.shot(L(6) + 0.15, XE, 150, 0.50)
    film.shot(film.duration - 1.0, XE, 100, 0.54)
    film.shot(film.duration, XE, 100, 0.55)
    return film
