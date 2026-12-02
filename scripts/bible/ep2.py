"""Bible series — Episode 2: The Cross (the Passion). Multi-voice dialog (Kokoro TTS).
Scripture: Luke 22:42-44, Matt 26:49, Luke 22:48, John 18:33-36, John 19:1-6, Mark 15:17-21, Luke 23:33-43,
Matt 27:45-51, John 19:30, Isaiah 53:5, Mark 15:39.
(scene, speaker, text, pause_after)"""
TITLE = ("EPISODE 2", "THE CROSS", "FOLLOW FOR PART 3")

# speaker -> (kokoro voice, speed, ffmpeg colour filter or "")
VOICES = {
    "NARRATOR": ("am_onyx", 0.92, ""),
    "JESUS": ("bm_lewis", 0.86, "aecho=0.8:0.5:40:0.12"),
    "JUDAS": ("am_eric", 0.95, ""),
    "PILATE": ("bm_george", 0.93, "aecho=0.8:0.6:60:0.16"),
    "CROWD": ("am_adam", 1.05, ""),          # layered with extra voices in the build
    "SOLDIER": ("am_fenrir", 1.0, ""),
    "CRIMINAL": ("am_echo", 0.9, ""),
    "CENTURION": ("am_michael", 0.88, ""),
}
CROWD_EXTRA = ["am_puck", "am_liam", "bm_fable", "am_santa", "af_nicole", "bm_daniel"]

LINES = [
    ("garden", "NARRATOR", "The night before he died, he went into a garden to pray.", 0.4),
    ("garden", "JESUS", "Father... if it is possible, take this cup from me. Yet not my will, but yours be done.", 0.5),
    ("garden", "NARRATOR", "He was in such anguish, his sweat fell like drops of blood.", 0.6),
    ("arrest", "NARRATOR", "Then came torches. Soldiers. And a friend.", 0.35),
    ("arrest", "JUDAS", "Greetings, Rabbi.", 0.5),
    ("arrest", "JESUS", "Judas... are you betraying the Son of Man with a kiss?", 0.4),
    ("arrest", "NARRATOR", "Every one of his disciples ran.", 0.6),
    ("trial", "PILATE", "Are you the king of the Jews?", 0.45),
    ("trial", "JESUS", "My kingdom is not of this world.", 0.45),
    ("trial", "PILATE", "I find no fault in this man.", 0.25),
    ("trial", "CROWD", "Crucify him! Crucify him!", 0.6),
    ("scourge", "NARRATOR", "So Pilate had him flogged. A Roman whip, with bone and metal tied into its tails.", 0.4),
    ("scourge", "NARRATOR", "Lash after lash, until his back was torn open.", 0.6),
    ("thorns", "NARRATOR", "They twisted thorns into a crown, and pressed it onto his head.", 0.3),
    ("thorns", "SOLDIER", "Hail, king of the Jews!", 0.4),
    ("thorns", "NARRATOR", "They spat on him. They beat him. And he said nothing.", 0.6),
    ("road", "NARRATOR", "Then they made him carry his own cross, through the streets, up the hill.", 0.35),
    ("road", "NARRATOR", "He fell. So they forced a stranger, Simon, to carry it for him.", 0.6),
    ("cross", "NARRATOR", "At a place called Golgotha, they nailed him to the cross.", 0.5),
    ("cross", "JESUS", "Father, forgive them. They do not know what they are doing.", 0.5),
    ("cross", "CRIMINAL", "Jesus, remember me when you come into your kingdom.", 0.4),
    ("cross", "JESUS", "Truly I tell you, today you will be with me in paradise.", 0.6),
    ("dark", "NARRATOR", "At noon, darkness covered the whole land.", 0.4),
    ("dark", "JESUS", "My God, my God... why have you forsaken me?", 0.7),
    ("dark", "JESUS", "It is finished.", 0.6),
    ("dark", "NARRATOR", "The earth shook. And the curtain of the temple tore in two.", 0.6),
    ("why", "NARRATOR", "He was pierced for our transgressions. By his wounds, we are healed.", 0.5),
    ("why", "CENTURION", "Surely this man was the Son of God.", 0.7),
    ("title", "NARRATOR", "Episode two. The Cross. Follow for part three.", 0.0),
]
# keywords shown in GOLD CAPS in the captions
KEYWORDS = {"garden", "pray", "blood", "kiss", "torches", "king", "kingdom", "crucify", "flogged", "whip", "lash", "thorns", "crown",
            "cross", "simon", "golgotha", "nailed", "forgive", "paradise", "darkness", "forsaken", "finished", "curtain",
            "pierced", "healed", "son", "god", "father"}
