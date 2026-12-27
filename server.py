from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FIXTUBE Custom Catalog Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CUSTOM_VIDEOS = [
    {
        "id": "aqz-KE-bpKQ",
        "title": "Big Buck Bunny 60fps 4K - Blender Open Movie",
        "channel": "Blender Foundation",
        "thumb": ""
    },
    {
        "id": "LXb3EKWsInQ",
        "title": "COSTA RICA IN 4K 60fps HDR",
        "channel": "Jacob + Katie Schwarz",
        "thumb": ""
    }
]

@app.get("/api/videos")
def get_videos():
    return {"items": CUSTOM_VIDEOS}

@app.get("/api/search")
def search_videos(q: str = ""):
    q_low = q.lower()
    results = [
        v for v in CUSTOM_VIDEOS
        if q_low in v["title"].lower() or q_low in v["channel"].lower()
    ]
    return {"items": results}
