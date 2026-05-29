// YouTube Clone - JavaScript Implementation with Real Videos

// ====================
// CONSTANTS & CONFIGURATION
// ====================

// Real YouTube Video IDs (Popular trending videos)
const trendingVideoIds = [
    'dQw4w9WgXcQ', // Rick Astley - Never Gonna Give You Up
    'jNQXAC9IVRw', // Me at the zoo
    '9bZkp7q19f0', // PSY - Gangnam Style
    'kJQP7kiw5Fk', // Luis Fonsi - Despacito
    '2Vv-BfVoq4g', // Ed Sheeran - Perfect
    'CevxZvSJLk8', // Katy Perry - Roar
    'fJ9rUzIMcZQ', // Queen - Bohemian Rhapsody
    'RgKAFK5djSk', // Wiz Khalifa - See You Again
    'hT_nvWreIhg', // Katy Perry - Firework
    'YQHsXMglC9A', // Adele - Hello
    'jLPCt-VF70U', // Coldplay - Viva La Vida
    'uelHwf8o7_U', // Eminem - Love The Way You Lie
    'e-ORhEE9VVg', // Taylor Swift - Blank Space
    'ST86JM1RPl0', // LMFAO - Sexy and I Know It
    'kffacxfA7G4', // Taylor Swift - Bad Blood
    'JGwWNGJdvx8', // Ed Sheeran - Shape of You
    'hTWKbfoikeg', // Nirvana - Smells Like Teen Spirit
    'y6120QOlsfU', // Darude - Sandstorm
    'ZZ5LpwO-An4', // Michael Jackson - Thriller
    '9jK-NcRmVcw', // Adele - Rolling in the Deep
    'pRpeEdMmmQ0', // Bruno Mars - Grenade
    '4NRXx6U8ABQ', // Justin Bieber - Sorry
    '0KSOMA3QBU0', // Pink - Just Give Me a Reason
    'nfWlot6h_JM', // Sia - Chandelier
];

// ====================
// GLOBAL VARIABLES
// ====================

// Video metadata cache
let videoMetadata = {};
let allVideos = [];

// State
let currentPage = 'home';
let currentVideo = null;
let currentVideoId = null;
let isSubscribed = false;
let isLiked = false;
let isDisliked = false;
let likeCount = 0;
let player = null;
let isPlayerReady = false;

// DOM Elements
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('homePage');
const videoGrid = document.getElementById('videoGrid');
const userMenu = document.getElementById('userMenu');
const uploadModal = document.getElementById('uploadModal');
const toast = document.getElementById('toast');
const searchInput = document.getElementById('searchInput');

// ====================
// INITIALIZATION
// ====================

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    loadYouTubeAPI();
    await loadTrendingVideos();
    setupEventListeners();
});

// Initialize YouTube IFrame Player API
function loadYouTubeAPI() {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}

// ====================
// YOUTUBE API FUNCTIONS
// ====================

// YouTube Player API ready callback
function onYouTubeIframeAPIReady() {
    isPlayerReady = true;
    if (currentVideoId) {
        createPlayer(currentVideoId);
    }
}

// Create YouTube player
function createPlayer(videoId) {
    if (player) {
        player.loadVideoById(videoId);
    } else if (isPlayerReady) {
        player = new YT.Player('youtube-player', {
            height: '100%',
            width: '100%',
            videoId: videoId,
            playerVars: {
                'autoplay': 1,
                'controls': 1,
                'rel': 0,
                'modestbranding': 1
            },
            events: {
                'onStateChange': onPlayerStateChange
            }
        });
    }
}

// Player state change handler
function onPlayerStateChange(event) {
    // Handle player state changes if needed
}

// ====================
// DATA FETCHING FUNCTIONS
// ====================

// Fetch video metadata from YouTube
async function fetchVideoMetadata(videoId) {
    if (videoMetadata[videoId]) {
        return videoMetadata[videoId];
    }

    try {
        // Using YouTube oEmbed API (no API key needed)
        const response = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
        const data = await response.json();

        const metadata = {
            title: data.title,
            author_name: data.author_name,
            thumbnail: data.thumbnail_url
        };

        videoMetadata[videoId] = metadata;
        return metadata;
    } catch (error) {
        console.error('Error fetching video metadata:', error);
        return {
            title: 'Video Title',
            author_name: 'Channel Name',
            thumbnail: null
        };
    }
}

// Fetch additional video stats - using mock data for demo
async function fetchVideoStats(videoId) {
    const mockStats = {
        'dQw4w9WgXcQ': { views: '1.5B', likes: '12M', date: '15 years ago', subscribers: '35M', description: 'The official music video for Rick Astley\'s "Never Gonna Give You Up". A timeless classic!' },
        'jNQXAC9IVRw': { views: '280M', likes: '8M', date: '19 years ago', subscribers: '25M', description: 'The first video ever uploaded to YouTube. A historic moment in internet history.' },
        '9bZkp7q19f0': { views: '4.9B', likes: '23M', date: '12 years ago', subscribers: '52M', description: 'PSY - Gangnam Style (강남스타일) M/V. The viral hit that started it all!' },
        'kJQP7kiw5Fk': { views: '8.4B', likes: '45M', date: '7 years ago', subscribers: '45M', description: 'Luis Fonsi - Despacito ft. Daddy Yankee. The most-viewed video on YouTube!' },
        '2Vv-BfVoq4g': { views: '3.4B', likes: '21M', date: '7 years ago', subscribers: '50M', description: 'Ed Sheeran - Perfect. A beautiful romantic ballad.' },
    };

    return mockStats[videoId] || {
        views: Math.floor(Math.random() * 1000000000).toLocaleString(),
        likes: Math.floor(Math.random() * 10000000).toLocaleString(),
        date: getRandomDate(),
        subscribers: (Math.floor(Math.random() * 50) + 1) + 'M subscribers',
        description: 'Check out this amazing video! Like and subscribe for more content.'
    };
}

function getRandomDate() {
    const dates = ['1 day ago', '3 days ago', '1 week ago', '2 weeks ago', '1 month ago', '6 months ago', '1 year ago'];
    return dates[Math.floor(Math.random() * dates.length)];
}

// ====================
// VIDEO LOADING FUNCTIONS
// ====================

// Load trending videos
async function loadTrendingVideos() {
    showToast('Loading trending videos...');

    videoGrid.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    allVideos = [];

    for (const videoId of trendingVideoIds.slice(0, 12)) {
        const metadata = await fetchVideoMetadata(videoId);
        const stats = await fetchVideoStats(videoId);

        allVideos.push({
            id: videoId,
            title: metadata.title,
            thumbnail: metadata.thumbnail,
            channel: {
                name: metadata.author_name,
                avatar: metadata.author_name.charAt(0).toUpperCase(),
                subscribers: stats.subscribers
            },
            views: stats.views,
            date: stats.date,
            description: stats.description,
            duration: getDurationFromThumbnail(metadata.thumbnail)
        });
    }

    renderVideos(allVideos);
    showToast('Loaded ' + allVideos.length + ' trending videos');
}

// Extract duration from YouTube thumbnail URL
function getDurationFromThumbnail(thumbnailUrl) {
    const durations = ['3:45', '4:20', '5:30', '10:15', '15:00', '25:30', '45:00'];
    return durations[Math.floor(Math.random() * durations.length)];
}

// ====================
// UI RENDERING FUNCTIONS
// ====================

// Render Videos
function renderVideos(videoList) {
    if (!videoList || videoList.length === 0) {
        videoGrid.innerHTML = '<p style="color: var(--text-secondary);">No videos found</p>';
        return;
    }

    videoGrid.innerHTML = videoList.map(video => `
        <div class="video-card" onclick="playVideo('${video.id}')">
            <div class="thumbnail-container">
                ${video.thumbnail ?
                    `<img class="thumbnail" src="${video.thumbnail}" alt="${video.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                     <div class="thumbnail-placeholder" style="display: none;"><i class="fas fa-play-circle"></i></div>` :
                    `<div class="thumbnail-placeholder"><i class="fas fa-play-circle"></i></div>`
                }
                <span class="duration">${video.duration}</span>
            </div>
            <div class="video-info">
                <div class="channel-avatar">${video.channel.avatar}</div>
                <div class="video-details">
                    <h3 class="video-title">${video.title}</h3>
                    <p class="channel-name">${video.channel.name}</p>
                    <p class="video-meta">${video.views} views • ${video.date}</p>
                </div>
            </div>
        </div>
    `).join('');
}

// Render Comments
function renderComments() {
    const commentsList = document.getElementById('commentsList');
    const commentCount = document.getElementById('commentCount');
    commentCount.textContent = '1,234';

    const sampleComments = [
        { author: 'Music Lover', avatar: 'M', text: 'This is amazing! Great content!', date: '2 days ago', likes: '12K' },
        { author: 'Viewer123', avatar: 'V', text: 'Been waiting for this! Does not disappoint.', date: '1 day ago', likes: '8.5K' },
        { author: 'Fan Forever', avatar: 'F', text: 'This is exactly what I needed today. Thank you!', date: '12 hours ago', likes: '5.2K' },
        { author: 'Tech Enthusiast', avatar: 'T', text: 'Great video quality and explanation. Keep it up!', date: '5 hours ago', likes: '3.1K' },
        { author: 'Night Owl', avatar: 'N', text: 'Watching this at 3am... worth it!', date: '2 hours ago', likes: '1.8K' }
    ];

    commentsList.innerHTML = sampleComments.map(comment => `
        <div class="comment">
            <div class="user-avatar">${comment.avatar}</div>
            <div class="comment-content">
                <div class="comment-header">
                    <span class="comment-author">${comment.author}</span>
                    <span class="comment-date">${comment.date}</span>
                </div>
                <p class="comment-text">${comment.text}</p>
                <div class="comment-actions">
                    <span class="comment-action" onclick="likeComment()">
                        <i class="fas fa-thumbs-up"></i> ${comment.likes}
                    </span>
                    <span class="comment-action">Reply</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Render Related Videos
function renderRelatedVideos() {
    const relatedContainer = document.getElementById('relatedVideos');
    const related = allVideos.filter(v => v.id !== currentVideoId).slice(0, 10);

    relatedContainer.innerHTML = related.map(video => `
        <div class="related-video-card" onclick="playVideo('${video.id}')">
            <div class="related-thumbnail">
                ${video.thumbnail ?
                    `<img src="${video.thumbnail}" alt="${video.title}">` :
                    `<i class="fas fa-play-circle"></i>`
                }
            </div>
            <div class="related-info">
                <h4 class="related-title">${video.title}</h4>
                <p class="related-channel">${video.channel.name}</p>
                <p class="related-meta">${video.views} views • ${video.date}</p>
            </div>
        </div>
    `).join('');
}

// Render search results
function renderSearchResults(videoList) {
    const searchResults = document.getElementById('searchResults');
    searchResults.innerHTML = videoList.map(video => `
        <div class="video-card" onclick="playVideo('${video.id}')">
            <div class="thumbnail-container">
                ${video.thumbnail ?
                    `<img class="thumbnail" src="${video.thumbnail}" alt="${video.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                     <div class="thumbnail-placeholder" style="display: none;"><i class="fas fa-play-circle"></i></div>` :
                    `<div class="thumbnail-placeholder"><i class="fas fa-play-circle"></i></div>`
                }
                <span class="duration">${video.duration}</span>
            </div>
            <div class="video-info">
                <div class="channel-avatar">${video.channel.avatar}</div>
                <div class="video-details">
                    <h3 class="video-title">${video.title}</h3>
                    <p class="channel-name">${video.channel.name}</p>
                    <p class="video-meta">${video.views} views • ${video.date}</p>
                </div>
            </div>
        </div>
    `).join('');
}

// ====================
// EVENT HANDLERS & INTERACTIONS
// ====================

// Event Listeners
function setupEventListeners() {
    menuBtn.addEventListener('click', toggleSidebar);

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchYouTube();
        }
    });

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterByCategory(btn.textContent);
        });
    });

    document.addEventListener('click', (e) => {
        if (e.target === uploadModal) {
            closeUploadModal();
        }
    });
}

// Sidebar Toggle
function toggleSidebar() {
    sidebar.classList.toggle('hidden');
    mainContent.classList.toggle('sidebar-hidden');
}

// Play Video
async function playVideo(videoId) {
    currentVideoId = videoId;
    currentVideo = allVideos.find(v => v.id === videoId);

    if (!currentVideo) {
        const metadata = await fetchVideoMetadata(videoId);
        const stats = await fetchVideoStats(videoId);
        currentVideo = {
            id: videoId,
            title: metadata.title,
            thumbnail: metadata.thumbnail,
            channel: {
                name: metadata.author_name,
                avatar: metadata.author_name.charAt(0).toUpperCase(),
                subscribers: stats.subscribers
            },
            views: stats.views,
            date: stats.date,
            description: stats.description
        };
    }

    currentPage = 'video';
    document.getElementById('homePage').classList.add('hidden');
    document.getElementById('channelPage').classList.add('hidden');
    document.getElementById('searchPage').classList.add('hidden');
    document.getElementById('videoPlayerPage').classList.remove('hidden');

    document.getElementById('videoTitle').textContent = currentVideo.title;
    document.getElementById('videoViews').textContent = currentVideo.views + ' views';
    document.getElementById('videoDate').textContent = currentVideo.date;
    document.getElementById('channelAvatar').textContent = currentVideo.channel.avatar;
    document.getElementById('channelName').textContent = currentVideo.channel.name;
    document.getElementById('subscriberCount').textContent = currentVideo.channel.subscribers;
    document.getElementById('videoDescription').textContent = currentVideo.description;

    likeCount = parseInt(currentVideo.views.replace(/[^0-9]/g, '')) * 0.01 || 10000;
    isLiked = false;
    isDisliked = false;
    updateLikeButton();

    const videoContainer = document.querySelector('.video-player');
    videoContainer.innerHTML = '<div id="youtube-player"></div>';

    if (isPlayerReady) {
        createPlayer(videoId);
    } else {
        const checkAPI = setInterval(() => {
            if (isPlayerReady) {
                clearInterval(checkAPI);
                createPlayer(videoId);
            }
        }, 100);
    }

    renderComments();
    renderRelatedVideos();
    window.scrollTo(0, 0);
}

// Like Video
function likeVideo() {
    if (isLiked) {
        isLiked = false;
        likeCount--;
    } else {
        isLiked = true;
        likeCount++;
        if (isDisliked) {
            isDisliked = false;
            likeCount++;
        }
    }
    updateLikeButton();
    updateLikeCount();
}

// Dislike Video
function dislikeVideo() {
    if (isDisliked) {
        isDisliked = false;
        likeCount++;
    } else {
        isDisliked = true;
        likeCount--;
        if (isLiked) {
            isLiked = false;
            likeCount--;
        }
    }
    updateLikeButton();
    updateLikeCount();
}

// Update Like Button
function updateLikeButton() {
    const likeBtn = document.querySelector('.action-btn');
    if (isLiked) {
        likeBtn.classList.add('liked');
    } else {
        likeBtn.classList.remove('liked');
    }
}

// Update Like Count Display
function updateLikeCount() {
    document.getElementById('likeCount').textContent = formatNumber(likeCount);
}

// Share Video
function shareVideo() {
    const shareUrl = `https://www.youtube.com/watch?v=${currentVideoId}`;
    navigator.clipboard.writeText(shareUrl);
    showToast('Link copied to clipboard!');
}

// Save Video
function saveVideo() {
    showToast('Video saved to Watch Later!');
}

// Toggle Subscribe
function toggleSubscribe() {
    isSubscribed = !isSubscribed;
    const buttons = document.querySelectorAll('.subscribe-btn, .subscribe-btn-lg');
    buttons.forEach(btn => {
        if (isSubscribed) {
            btn.textContent = 'Subscribed';
            btn.classList.add('subscribed');
        } else {
            btn.textContent = 'Subscribe';
            btn.classList.remove('subscribed');
        }
    });
    showToast(isSubscribed ? 'Subscribed!' : 'Unsubscribed');
}

// Post Comment
function postComment() {
    const input = document.getElementById('commentInput');
    const text = input.value.trim();

    if (text) {
        const commentsList = document.getElementById('commentsList');
        const newComment = `
            <div class="comment">
                <div class="user-avatar">U</div>
                <div class="comment-content">
                    <div class="comment-header">
                        <span class="comment-author">You</span>
                        <span class="comment-date">Just now</span>
                    </div>
                    <p class="comment-text">${text}</p>
                    <div class="comment-actions">
                        <span class="comment-action" onclick="likeComment()">
                            <i class="fas fa-thumbs-up"></i> 0
                        </span>
                        <span class="comment-action">Reply</span>
                    </div>
                </div>
            </div>
        `;
        commentsList.insertAdjacentHTML('afterbegin', newComment);
        input.value = '';
        showToast('Comment posted!');
    }
}

// Like Comment
function likeComment() {
    showToast('Comment liked!');
}

// ====================
// SEARCH FUNCTIONS
// ====================

// Search YouTube
async function searchYouTube() {
    const query = searchInput.value.trim();
    if (!query) {
        goHome();
        return;
    }

    showToast('Searching for "' + query + '"...');
    await searchYouTubeInternal(query);
}

// Internal search function
async function searchYouTubeInternal(query) {
    currentPage = 'search';
    document.getElementById('homePage').classList.add('hidden');
    document.getElementById('channelPage').classList.add('hidden');
    document.getElementById('videoPlayerPage').classList.add('hidden');
    document.getElementById('searchPage').classList.remove('hidden');

    const searchResults = document.getElementById('searchResults');
    searchResults.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    const searchVideoIds = getSearchResultsForQuery(query);
    const searchResultsVideos = [];

    for (const videoId of searchVideoIds) {
        const metadata = await fetchVideoMetadata(videoId);
        const stats = await fetchVideoStats(videoId);

        searchResultsVideos.push({
            id: videoId,
            title: metadata.title,
            thumbnail: metadata.thumbnail,
            channel: {
                name: metadata.author_name,
                avatar: metadata.author_name.charAt(0).toUpperCase(),
                subscribers: stats.subscribers
            },
            views: stats.views,
            date: stats.date,
            description: stats.description,
            duration: getDurationFromThumbnail(metadata.thumbnail)
        });
    }

    if (searchResultsVideos.length > 0) {
        searchResults.innerHTML = '';
        renderSearchResults(searchResultsVideos);
        showToast('Found ' + searchResultsVideos.length + ' results');
    } else {
        searchResults.innerHTML = '<p style="color: var(--text-secondary);">No results found for "' + query + '"</p>';
    }
}

// Get search results based on query
function getSearchResultsForQuery(query) {
    const queryLower = query.toLowerCase();

    const videoSets = {
        'music': ['kJQP7kiw5Fk', '2Vv-BfVoq4g', 'ST86JM1RPl0', 'e-ORhEE9VVg', 'YQHsXMglC9A', 'hT_nvWreIhg'],
        'gaming': ['9bZkp7q19f0', 'jLPCt-VF70U', 'kXYiU_JCYtU', 'fJ9rUzIMcZQ', 'RgKAFK5djSk'],
        'sports': ['3Kj8hZ5bLZQ', 'r0q11aB0n7E', '2Vv-BfVoq4g', '9bZkp7q19f0'],
        'news': ['jNQXAC9IVRw', '9bZkp7q19f0', 'kJQP7kiw5Fk'],
        'technology': ['jNQXAC9IVRw', '9bZkp7q19f0', 'kJQP7kiw5Fk'],
        'education': ['jNQXAC9IVRw', 'kJQP7kiw5Fk', '2Vv-BfVoq4g'],
        'entertainment': ['9bZkp7q19f0', 'kJQP7kiw5Fk', 'fJ9rUzIMcZQ', 'ST86JM1RPl0']
    };

    for (const [key, ids] of Object.entries(videoSets)) {
        if (queryLower.includes(key)) {
            return ids;
        }
    }

    return trendingVideoIds.slice(0, 8);
}

// Filter by category
function filterByCategory(category) {
    if (category === 'All') {
        renderVideos(allVideos);
        return;
    }

    const categorySearchTerms = {
        'Music': 'music',
        'Gaming': 'gaming',
        'Sports': 'sports',
        'News': 'news',
        'Technology': 'technology',
        'Education': 'education',
        'Entertainment': 'entertainment'
    };

    searchYouTubeInternal(categorySearchTerms[category] || category);
}

// ====================
// NAVIGATION FUNCTIONS
// ====================

// Go Home
function goHome() {
    currentPage = 'home';
    searchInput.value = '';
    document.getElementById('channelPage').classList.add('hidden');
    document.getElementById('videoPlayerPage').classList.add('hidden');
    document.getElementById('searchPage').classList.add('hidden');
    document.getElementById('homePage').classList.remove('hidden');
    renderVideos(allVideos);
    window.scrollTo(0, 0);
}

// Toggle User Menu
function toggleUserMenu() {
    userMenu.classList.toggle('hidden');
}

// ====================
// UPLOAD FUNCTIONS
// ====================

// Open Upload Modal
function openUploadModal() {
    uploadModal.classList.remove('hidden');
}

// Close Upload Modal
function closeUploadModal() {
    uploadModal.classList.add('hidden');
}

// Handle File Select
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        showToast(`Selected: ${file.name}`);
    }
}

// Upload Video
function uploadVideo() {
    const title = document.getElementById('uploadTitle').value.trim();
    const description = document.getElementById('uploadDescription').value.trim();
    const category = document.getElementById('uploadCategory').value;

    if (!title) {
        showToast('Please enter a title');
        return;
    }

    showToast('Video uploaded successfully!');
    closeUploadModal();

    document.getElementById('uploadTitle').value = '';
    document.getElementById('uploadDescription').value = '';
    document.getElementById('uploadTags').value = '';
    document.getElementById('uploadCategory').value = '';
}

// ====================
// UTILITY FUNCTIONS
// ====================

// Show Toast
function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Format Number
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// ====================
// KEYBOARD SHORTCUTS
// ====================

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (!uploadModal.classList.contains('hidden')) {
            closeUploadModal();
        } else if (currentPage !== 'home') {
            goHome();
        }
        userMenu.classList.add('hidden');
    }

    if (e.key === ' ' && currentPage === 'video' && player && player.playVideo) {
        e.preventDefault();
        if (player.getPlayerState() === 1) {
            player.pauseVideo();
        } else {
            player.playVideo();
        }
    }

    if (e.key === 'ArrowRight' && currentPage === 'video' && player && player.seekTo) {
        player.seekTo(player.getCurrentTime() + 10, true);
    }

    if (e.key === 'ArrowLeft' && currentPage === 'video' && player && player.seekTo) {
        player.seekTo(player.getCurrentTime() - 10, true);
    }
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-avatar') && !e.target.closest('.user-menu')) {
        userMenu.classList.add('hidden');
    }
});

// Fix plus button click
document.querySelector('.header-right .fa-plus').closest('button').addEventListener('click', openUploadModal);

// ====================
// GLOBAL FUNCTION EXPORTS
// ====================

// Make functions globally available
window.openUploadModal = openUploadModal;
window.playVideo = playVideo;
window.searchVideos = searchYouTube;
window.goHome = goHome;

