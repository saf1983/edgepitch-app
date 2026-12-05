import os
print(os.listdir("."))
with open("index.html", "r", encoding="utf-8") as f:
    txt = f.read()
print("index.html bytes:", len(txt), "has STORAGE_KEY_AF:", "STORAGE_KEY_AF" in txt)