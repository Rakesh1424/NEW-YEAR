from pathlib import Path
import streamlit as st

st.set_page_config(page_title="Happy New Year", page_icon="🎆", layout="wide")
root = Path(__file__).parent
read = lambda name: (root / name).read_text(encoding="utf-8")

# Put the CSS, photo and JavaScript into one page for the iframe.
page = read("index.html").replace('<link rel="stylesheet" href="style.css">', f"<style>{read('style.css')}</style>")
for name in ("photo-data.js", "app.js"):
    page = page.replace(f'<script src="{name}"></script>', f"<script>{read(name)}</script>")

# Make the iframe fill the whole screen and hide Streamlit's header.
st.html("""<style>
header, footer {display:none !important}
.stApp {background:#07060f}
iframe {position:fixed; inset:0; width:100vw !important; height:100vh !important; height:100dvh !important; border:0; z-index:1000}
</style>""")
st.iframe(page, height=600)
