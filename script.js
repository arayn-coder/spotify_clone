
const track = document.getElementById('track');
const btnPrev = document.querySelector('.prev');
const btnNext = document.querySelector('.next');
const prev_btn = document.getElementById('prev_btn');
const next_btn = document.getElementById('next_btn');
const play_btn = document.getElementById('play_btn');
const cards = document.querySelectorAll(".card");
let currentsong = new Audio();
let cardCurrsong = new Audio();




let step = 0; // we'll calculate it on window load
let songs;

// to convert seconds to MM:SS format
function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(remainingSeconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}



function updateButtons() {
  const scrollLeft = track.scrollLeft;
  const maxScroll = track.scrollWidth - track.clientWidth;

  // Disable prev if at start
  if (scrollLeft <= 0) {
    btnPrev.style.opacity = '0';
    btnPrev.disabled = true;
  } else {
    btnPrev.style.opacity = '1';
    btnPrev.disabled = false;
  }

  // Disable next if at end
  if (scrollLeft >= maxScroll - 1) {
    btnNext.style.opacity = '0';
    btnNext.disabled = true;
  } else {
    btnNext.style.opacity = '1';
    btnNext.disabled = false;
  }
}

function slide(amount) {
  const maxScroll = track.scrollWidth - track.clientWidth;
  const newPos = Math.max(0, Math.min(track.scrollLeft + amount, maxScroll));
  track.scrollTo({ left: newPos, behavior: 'smooth' });

  // Delay button state check slightly so scroll has time to settle
  setTimeout(updateButtons, 300);
}

// get songs from server

async function getsong() {

  let a = await fetch("http://127.0.0.1:3000/Songs/")
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let as = div.getElementsByTagName("a")
  songs = []
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split("Songs/")[1]);
    }
  }

  return songs;


}

function cardchange() {
  window.addEventListener('load', () => {
    const cardWidth = track.querySelector('.card').offsetWidth;
    const gap = parseFloat(getComputedStyle(track).gap);
    step = cardWidth + gap;

    btnPrev.onclick = () => slide(-step);
    btnNext.onclick = () => slide(step);

    // Initial state
    updateButtons();
  });
}

cardchange();

// Update UI for the currently playing card
function updateUIForPlayingCard(currentPlayingCard) {
  document.querySelectorAll(".card").forEach(card => {
    const btn = card.querySelector(".media-btn");
    if (!btn) return;

    if (card === currentPlayingCard) {
      card.classList.add("playing");
      btn.innerHTML = `
        <svg class="icon" viewBox="0 0 24 24" width="28" height="28" fill="black">
          <rect x="6" y="4" width="4" height="16" rx="1"></rect>
          <rect x="14" y="4" width="4" height="16" rx="1"></rect>
        </svg>`;
    } else {
      card.classList.remove("playing");
      btn.innerHTML = `
        <svg class="icon" viewBox="0 0 24 24" width="28" height="28" fill="black">
          <polygon points="5,3 19,12 5,21" />
        </svg>`;
    }
  });
}





const playMusic = async (trackSong, pause = false) => {
  // Build a proper URL (encode spaces etc.)
  const url = `/Songs/${encodeURI(trackSong)}`;

  // Update currentIndex based on trackSong
  currentIndex = songs.findIndex(song => song === trackSong);

  // Only change src if different (prevents tiny glitches)
  if (currentsong.src !== new URL(url, location.href).href) {
    currentsong.src = url;
    currentsong.load();
  }

  document.querySelector(".songinfo").textContent = decodeURI(trackSong);
  document.querySelector(".timeinfo").textContent = "00:00/00:00";

  document.querySelectorAll(".card").forEach(card => {
    const link = card.querySelector("a");
    let playBtn = card.querySelector(".media-btn");

    if (!link || !playBtn) return;

    const songName = decodeURIComponent(link.getAttribute("href").split("Songs/")[1]).trim();
    const isCurrent = songName === decodeURIComponent(trackSong).trim();
    // cardCurrsong = isCurrent
    // console.log(isCurrent)
   

    if (isCurrent) {
      card.classList.add("playing");
      playBtn.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24" fill="black">
        <rect x="6" y="4" width="4" height="16" rx="1"></rect>
        <rect x="14" y="4" width="4" height="16" rx="1"></rect>
      </svg>`;

    } else {
      card.classList.remove("playing");
      playBtn.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24" fill="black">
        <polygon points="5,3 19,12 5,21" />
      </svg>`;

    }


  });


  if (!pause) {


    try {
      await currentsong.play();
      play_btn.src = "img/pause.svg";


    } catch (err) {
      console.error("Playback failed:", err);
      play_btn.src = "img/play.svg";

    }
  } else {
    play_btn.src = "img/play.svg";

  }
};


  
async function main() {

  // load songs list 
  songs = await getsong();
  playMusic(songs[0], true)


  let songUL = document.querySelector('.songlist').getElementsByTagName('ul')[0];

  for (const song of songs) {
    songUL.innerHTML = songUL.innerHTML + `<li>
                            <div class="song-img"><img src="img/music.svg" alt="" srcset=""></div>
                            <div class="songname">${song.replaceAll("%20", " ")}</div>
                            <div class="playnow"><div>Play now</div>
                                <img class = "play-svg" src="img/play.svg" alt="" srcset="">
                            </div>

                        </li>`;

  }

  Array.from(document.querySelector(".songlist").getElementsByTagName("li")).forEach(li => {
    li.addEventListener("click", () => {
      const name = li.querySelector(".songname").textContent.trim();
      playMusic(name, false); // autoplay



    });

  });



  // play first song
  // var audio = new Audio(songs[0]);
  // audio.play();


  currentsong.addEventListener("timeupdate", () => {
    const cur = currentsong.currentTime;
    const dur = currentsong.duration || 0;
    document.querySelector(".timeinfo").textContent =
      `${secondsToMinutesSeconds(cur)}/${secondsToMinutesSeconds(dur)}`;

    if (dur) {
      document.querySelector(".seekbar-circle").style.left = (cur / dur) * 100 + "%";
    }
  });


  document.querySelector(".seek-bar").addEventListener("click", e => {
    const bar = e.currentTarget;
    const pct = e.offsetX / bar.getBoundingClientRect().width;
    const dur = currentsong.duration || 0;
    if (dur) {
      currentsong.currentTime = pct * dur;        // <-- actually seek
      document.querySelector(".seekbar-circle").style.left = (pct * 100) + "%";
    }
  });
play_btn.addEventListener("click", () => {
  // take the current song source and filter it to get the song name
  const currentSrc = decodeURIComponent(currentsong.src.split("Songs/")[1] || "").trim();

  if (currentsong.paused) {
    currentsong.play();
    play_btn.src = "img/pause.svg";

    // 🔄 Find the matching card and update
    document.querySelectorAll(".card").forEach(card => {
      const link = card.querySelector("a");
      if (!link) return;
       
      //taek current card song naem and decode it
      const cardSong = decodeURIComponent(link.getAttribute("href").split("Songs/")[1]).trim();

      if (cardSong === currentSrc) {
        updateUIForPlayingCard(card);
      }
    });

  } else {
    currentsong.pause();
    play_btn.src = "img/play.svg";

    // 🔄 Remove all card playing styles
    updateUIForPlayingCard(null);
  }
});

  next_btn.addEventListener("click", () => {
    if (currentIndex < songs.length - 1) {
      currentsong.pause();
      currentIndex++;
      playMusic(songs[currentIndex]);
    }
  });

  prev_btn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentsong.pause();
      currentIndex--;
      playMusic(songs[currentIndex]);
    }
  })

  let volume = document.querySelector(".range").getElementsByTagName("input")[0]
  volume.addEventListener("change", e => {
    console.log("Setting volume to", e.target.value, "/ 100")

    let current_volume = currentsong.volume = parseInt(e.target.value) / 100
    console.log(current_volume)
    let volume_svg = document.querySelector(".volumeSvg")
    if (current_volume >= 0.5 && current_volume <= 1) {
      volume_svg.src = "img/volume-max.svg"
    }

    else if (current_volume > 0 && current_volume <= 0.5) {
      volume_svg.src = "img/volume-min.svg"
    }

    else {
      volume_svg.src = "img/volume-xmark.svg"
    }

  })


  Array.from(document.querySelector(".card-continer").getElementsByClassName("card")).forEach(card => {
    card.addEventListener("click", () => {
      let link = card.getElementsByTagName("a")[0]
      let songUrl = link.href.split("Songs/")[1].replaceAll("%20", " ")
      // console.log(songUrl)
      if (currentsong.src !== new URL(songUrl, location.href).href) {
        playMusic(songUrl, false); // autoplay
      }


    });

  });












}


main()

