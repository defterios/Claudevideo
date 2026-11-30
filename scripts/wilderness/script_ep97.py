"""Special 4 (internal EP=97, folder v104) — "Who Is Santa Claus?" Pastel hand-drawn style (like Special 3).
Facts: Saint Nicholas, born in Patara and bishop of Myra (Lycia, today Demre in Turkey), 4th century; feast day 6 December;
the legend of the three daughters; "Santa = Satan" and Krampus (Alpine folklore); Luther's Christkind (16th c.); Council of Nicaea tradition (325) and the secret bags of gold; relics taken to Bari, Italy in 1087; Dutch "Sinterklaas" →
"Santa Claus" in New York; the 1823 poem "A Visit from St. Nicholas" (sleigh, eight reindeer); Thomas Nast's drawings (1860s,
North Pole); 1930s adverts made the red-suited image famous. Ends on Matthew 6:3-4 and Christ as the true gift.
Each entry: (scene id, text, voice, speed, pause after in seconds, highlighted caption words)."""
N = "bm_george"   # narrator
J = "am_michael"  # Jesus
T = "-"
LEAD = 3.2
END_LEAD = 1.7
LINES = [
    ("hook",     "Every Christmas, we see him: the jolly man in red, with a white beard and a bag full of gifts. But who exactly is Santa Claus?", N, 0.92, 0.6, ["Santa"]),
    ("real",     "The surprising answer: he was a real person. A Christian bishop named Nicholas.", N, 0.9, 0.5, ["real", "Nicholas"]),
    ("born",     "Nicholas was born around the year two hundred and seventy, in a town by the sea, in what is now Turkey.", N, 0.92, 0.4, ["Turkey"]),
    ("orphan",   "His parents died when he was young, and left him a lot of money. Nicholas decided to use it to help people in need.", N, 0.92, 0.5, ["help"]),
    ("bishop",   "He became the bishop of a city called Myra, and he was known for his kindness to the poor, and to children.", N, 0.92, 0.5, ["Myra", "children"]),
    ("father",   "The most famous story: a poor father had three daughters, but no money for them to marry.", N, 0.92, 0.4, ["three"]),
    ("night",    "So at night, Nicholas secretly threw a bag of gold through their window. Some say it landed in a stocking, drying by the fire.", N, 0.9, 0.5, ["secretly", "stocking"]),
    ("three",    "He did it three times, one for each daughter. And he never wanted anyone to know.", N, 0.9, 0.6, ["three", "never"]),
    ("died",     "Nicholas died on the sixth of December. That day is still celebrated as Saint Nicholas Day.", N, 0.9, 0.5, ["sixth", "December"]),
    ("dutch",    "In Holland, children called him Sinterklaas. When Dutch families moved to America, Sinterklaas slowly became Santa Claus.", N, 0.92, 0.5, ["Sinterklaas", "Santa"]),
    ("poem",     "In eighteen twenty-three, a famous poem gave him a flying sleigh, and eight reindeer.", N, 0.92, 0.4, ["sleigh", "reindeer"]),
    ("drawings", "Artists drew him round and jolly, living at the North Pole. And adverts in the nineteen-thirties made his red suit famous around the world.", N, 0.92, 0.6, ["North", "red"]),
    ("demon",    "Some people even say Santa is demonic. They point out that Santa has the same letters as Satan.", N, 0.92, 0.4, ["demonic", "Satan"]),
    ("santa",    "But Santa simply means saint. Sinterklaas comes from Sint Nicolaas: Saint Nicholas.", N, 0.9, 0.5, ["saint"]),
    ("krampus",  "In some old European folk tales, a horned creature called Krampus walked beside him. That came from folklore. Not from Nicholas, and not from the Bible.", N, 0.92, 0.5, ["Krampus", "folklore"]),
    ("sees",     "But Christians are right to be careful about one thing: only God sees everything. When Santa is made all-knowing, or takes the place of Jesus, that is where it goes wrong.", N, 0.9, 0.6, ["God", "Jesus"]),
    ("why",      "So why do people connect Nicholas with Christmas, instead of Jesus?",                N, 0.9, 0.5, ["Jesus"]),
    ("near",     "First, his feast day, the sixth of December, falls just before Christmas. So the two celebrations grew close.", N, 0.92, 0.4, ["sixth"]),
    ("luther",   "In the fifteen-hundreds, Martin Luther wanted children to look to Christ, so he taught that the Christ Child brings the gifts at Christmas. Over time, the gift-giving moved to Christmas, and Nicholas came with it.", N, 0.92, 0.5, ["Christ", "Christmas"]),
    ("shops",    "Then shops and adverts made Santa the face of Christmas, because Santa sells gifts. A baby in a manger does not sell toys.", N, 0.92, 0.6, ["sells", "manger"]),
    ("nicaea",   "But Nicholas himself would point to Jesus. Tradition says he stood at the great Council of Nicaea, in the year three hundred and twenty-five, to defend that Jesus is truly God.", N, 0.9, 0.6, ["Nicaea", "God"]),
    ("still",    "So behind the red suit, there is a bishop who loved Jesus.",                 N, 0.88, 0.6, ["Jesus"]),
    ("taught",   "Nicholas gave in secret, because that is what Jesus taught:",                       N, 0.9, 0.3, ["secret"]),
    ("secret",   "When you give, do not let your left hand know what your right hand is doing. And your Father, who sees what is done in secret, will reward you.", J, 0.84, 0.7, ["secret", "Father"]),
    ("gift",     "So every gift at Christmas is a small echo of the greatest gift of all.",          N, 0.88, 0.5, ["greatest"]),
    ("son",      "For God so loved the world, that he gave his only Son.",                            N, 0.85, 0.7, ["Son"]),
    ("give",     "So this Christmas, be like Nicholas. Give with love. Give in secret. And remember who Christmas is really about.", N, 0.88, 0.7, ["love", "secret", "really"]),
    ("end",      "Merry Christmas. Share this with someone who loves Santa.",                          N, 0.95, 1.0, ["Merry"]),
]
