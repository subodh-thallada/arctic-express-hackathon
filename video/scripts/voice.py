"""Voiceover: one mp3 per scene plus word timings for captions, written to public/vo/."""
import asyncio, json, os, sys
import edge_tts
from mutagen.mp3 import MP3

VOICE = "en-US-AndrewMultilingualNeural"
RATE = "+10%"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "vo")

SCENES = json.load(open(os.path.join(HERE, "..", "src", "script.json"), encoding="utf-8"))


async def one(scene):
    for attempt in range(5):
        try:
            return await once(scene)
        except edge_tts.exceptions.NoAudioReceived:
            # The free endpoint drops requests now and then; a retry gets through.
            await asyncio.sleep(2 + attempt * 2)
    raise RuntimeError(f"no audio for {scene['id']}")


async def once(scene):
    comm = edge_tts.Communicate(scene["text"], VOICE, rate=RATE, boundary="WordBoundary")
    path = os.path.join(OUT, f"{scene['id']}.mp3")
    words = []
    with open(path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                # Offsets come in 100 ns ticks.
                words.append({"w": chunk["text"], "s": chunk["offset"] / 1e7, "e": (chunk["offset"] + chunk["duration"]) / 1e7})
    return {"id": scene["id"], "seconds": MP3(path).info.length, "words": words}


async def main():
    os.makedirs(OUT, exist_ok=True)
    timings = [await one(s) for s in SCENES]
    json.dump(timings, open(os.path.join(HERE, "..", "src", "timings.json"), "w"), indent=1)
    for t in timings:
        print(f"{t['id']:10s} {t['seconds']:5.2f}s")
    print(f"total {sum(t['seconds'] for t in timings):.2f}s")


asyncio.run(main())
