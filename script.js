class Node {
    constructor(title, artist, albumArt) {
        this.title = title;
        this.artist = artist;
        this.albumArt = albumArt;
        this.next = null;
        this.prev = null;
    }
}

class DoublyLinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.current = null;
        this.size = 0;
    }

    addEnd(title, artist, albumArt) {
        const newNode = new Node(title, artist, albumArt);
        if (!this.head) {
            this.head = newNode;
            this.tail = newNode;
            this.current = newNode;
        } else {
            newNode.prev = this.tail;
            this.tail.next = newNode;
            this.tail = newNode;
        }
        this.size++;
    }

    addFront(title, artist, albumArt) {
        const newNode = new Node(title, artist, albumArt);
        if (!this.head) {
            this.head = newNode;
            this.tail = newNode;
            this.current = newNode;
        } else {
            newNode.next = this.head;
            this.head.prev = newNode;
            this.head = newNode;
        }
        this.size++;
    }

    deleteCurrent() {
        if (!this.current) return false;

        const toDelete = this.current;

        if (this.size === 1) {
            this.head = null;
            this.tail = null;
            this.current = null;
        } else {
            if (toDelete === this.head) {
                this.head = this.head.next;
                this.head.prev = null;
                this.current = this.head;
            } else if (toDelete === this.tail) {
                this.tail = this.tail.prev;
                this.tail.next = null;
                this.current = this.tail;
            } else {
                toDelete.prev.next = toDelete.next;
                toDelete.next.prev = toDelete.prev;
                this.current = toDelete.next;
            }
        }
        this.size--;
        return true;
    }

    nextTrack() {
        if (this.current && this.current.next) {
            this.current = this.current.next;
            return true;
        }
        return false;
    }

    prevTrack() {
        if (this.current && this.current.prev) {
            this.current = this.current.prev;
            return true;
        }
        return false;
    }

    reverse() {
        let temp = null;
        let curr = this.head;
        
        while (curr != null) {
            temp = curr.prev;
            curr.prev = curr.next;
            curr.next = temp;
            curr = curr.prev;
        }
        
        if (temp != null) {
            this.tail = this.head;
            this.head = temp.prev;
        }
    }
    
    getItems() {
        let items = [];
        let curr = this.head;
        while(curr) {
            items.push(curr);
            curr = curr.next;
        }
        return items;
    }
}

// UI Controllers
const playlist = new DoublyLinkedList();

// Albums pool for random images
const albumArts = ['assets/album1.png', 'assets/album2.png', 'assets/album3.png'];
const dummySongs = [
    { title: "Neon Nights", artist: "Synthwave Explorer" },
    { title: "Midnight Drive", artist: "Cyber Dreamer" },
    { title: "Ocean Breeze", artist: "Chillwave Vibes" },
    { title: "Future Unknown", artist: "Data Stream" }
];

// Initialize default playlist
dummySongs.forEach((song, index) => {
    playlist.addEnd(song.title, song.artist, albumArts[index % albumArts.length]);
});

// DOM Elements
const queueContainer = document.getElementById('playlist-queue');
const currentTitleEle = document.getElementById('current-song-title');
const currentArtistEle = document.getElementById('current-song-artist');
const currentArtEle = document.getElementById('current-album-art');

const btnAddFront = document.getElementById('add-front');
const btnAddEnd = document.getElementById('add-end');
const inputSong = document.getElementById('song-input');
const btnDelCurr = document.getElementById('delete-curr');
const btnReverse = document.getElementById('reverse-list');
const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');

const btnPlay = document.getElementById('btn-play');
const playIcon = document.getElementById('play-icon');
const audioWave = document.querySelector('.audio-wave');

let isPlaying = false;

// Update UI
function updateUI() {
    // Render Queue
    queueContainer.innerHTML = '';
    const items = playlist.getItems();
    
    items.forEach((item) => {
        const div = document.createElement('div');
        div.className = `queue-item ${item === playlist.current ? 'active' : ''}`;
        
        div.innerHTML = `
            <img src="${item.albumArt}" alt="art">
            <div class="queue-item-info">
                <span class="title">${item.title}</span>
                <span class="artist">${item.artist}</span>
            </div>
            ${item === playlist.current && isPlaying ? '<i class="fa-solid fa-volume-high" style="color:var(--primary); font-size:0.8rem;"></i>' : ''}
        `;
        queueContainer.appendChild(div);
    });

    // Update Player Current Info
    if (playlist.current) {
        currentTitleEle.textContent = playlist.current.title;
        currentArtistEle.textContent = playlist.current.artist;
        currentArtEle.src = playlist.current.albumArt;
    } else {
        currentTitleEle.textContent = "No song playing";
        currentArtistEle.textContent = "Empty Playlist";
        currentArtEle.src = albumArts[0];
        isPlaying = false;
        updatePlayState();
    }
}

function updatePlayState() {
    if (isPlaying && playlist.current) {
        playIcon.classList.remove('fa-play');
        playIcon.classList.add('fa-pause');
        audioWave.classList.add('playing');
        currentArtEle.style.transform = 'scale(1.05)';
    } else {
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');
        audioWave.classList.remove('playing');
        currentArtEle.style.transform = 'scale(1)';
    }
    updateUI(); // re-render queue for volume icon
}

// Event Listeners
btnPlay.addEventListener('click', () => {
    if(!playlist.current) return;
    isPlaying = !isPlaying;
    updatePlayState();
});

btnAddFront.addEventListener('click', () => {
    const title = inputSong.value.trim();
    if(title) {
        const randomArt = albumArts[Math.floor(Math.random() * albumArts.length)];
        playlist.addFront(title, "Unknown Artist", randomArt);
        inputSong.value = '';
        updateUI();
    }
});

btnAddEnd.addEventListener('click', () => {
    const title = inputSong.value.trim();
    if(title) {
        const randomArt = albumArts[Math.floor(Math.random() * albumArts.length)];
        playlist.addEnd(title, "Unknown Artist", randomArt);
        inputSong.value = '';
        updateUI();
    }
});

btnDelCurr.addEventListener('click', () => {
    playlist.deleteCurrent();
    updateUI();
});

btnReverse.addEventListener('click', () => {
    playlist.reverse();
    updateUI();
});

document.getElementById('btn-shuffle').addEventListener('click', () => {
    playlist.reverse(); // Simplified shuffle as reverse for demo
    updateUI();
});

btnNext.addEventListener('click', () => {
    if(playlist.nextTrack()){
        updateUI();
    }
});

btnPrev.addEventListener('click', () => {
    if(playlist.prevTrack()){
        updateUI();
    }
});

// Add simulation of progress bar
setInterval(() => {
    if(isPlaying && playlist.current) {
        const progress = document.querySelector('.progress');
        let width = parseFloat(progress.style.width || '35');
        width += 0.5;
        if(width > 100) width = 0;
        progress.style.width = width + '%';
    }
}, 500);

// Init
updateUI();
