// @ts-nocheck
function fillProfile() {
  document.getElementById("p-name").textContent = profile.name;
  const robloxLink = `<a href="${profile.profileUrl}" target="_blank" class="roblox-link">@${profile.robloxUser}</a>`;
  document.getElementById("p-roblox").innerHTML = robloxLink;
  
  if(profile.country) document.getElementById("p-country").textContent = profile.country;
  if(profile.zodiac) document.getElementById("p-zodiac").textContent = profile.zodiac;
  if(profile.birthday) document.getElementById("p-birthday").textContent = `🎂 ${profile.birthday}`;
}

// Função que busca a imagem usando o proxy corsproxy.io
async function fetchGameImage(link, imgElement) {
  try {
    const match = link.match(/\/games\/(\d+)/);
    if (!match) return; 
    const placeId = match[1];

    // Proxy para contornar o bloqueio do GitHub Pages
    const proxyUrl = "https://corsproxy.io/?"; 

    // 1. Pega o Universe ID
    const uniRes = await fetch(`${proxyUrl}https://apis.roblox.com/universes/v1/places/${placeId}/universe`);
    const uniData = await uniRes.json();
    
    if (!uniData.universeId) return;
    const universeId = uniData.universeId;

    // 2. Pede a thumbnail (tamanho 512x512)
    const thumbRes = await fetch(`${proxyUrl}https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${universeId}&size=512x512&format=Png&isCircular=false`);
    const thumbData = await thumbRes.json();

    // 3. Verifica se a imagem existe e se não está bloqueada
    const imageData = thumbData.data && thumbData.data[0] && thumbData.data[0].thumbnails && thumbData.data[0].thumbnails[0];
    
    if (imageData && imageData.imageUrl && imageData.state === "Completed") {
      imgElement.src = imageData.imageUrl;
      imgElement.style.opacity = "1"; // Faz a imagem aparecer
    }
  } catch (error) {
    console.error("Erro ao carregar imagem do jogo:", error);
  }
}

function buildStars(rating) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  return `
    <div class="stars-container" aria-label="Nota: ${rating} de 5">
      <div class="stars-empty">☆☆☆☆☆</div>
      <div class="stars-filled" style="width: ${percent}%">★★★★★</div>
    </div>
  `;
}

function fillGames() {
  const list = document.getElementById("games-list");
  const total = document.getElementById("total-games");
  list.innerHTML = "";
  total.textContent = games.length;
  
  games.forEach((game, index) => {
    const card = document.createElement("a");
    card.className = "game-card";
    card.href = game.link;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const topDiv = document.createElement("div");
    topDiv.className = "card-top";
    topDiv.innerHTML = `
      <span class="card-number">${String(index + 1).padStart(2, '0')}</span>
      <h3 class="card-title">${game.name}</h3>
    `;

    const img = document.createElement("img");
    img.className = "card-image";
    img.alt = game.name;
    img.src = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Crect width='100%25' height='100%25' fill='%231c1c21'/%3E%3C/svg%3E";
    
    fetchGameImage(game.link, img);

    const footer = document.createElement("div");
    footer.className = "card-footer";
    footer.innerHTML = buildStars(game.rating) + `<span class="rating-text">${Number(game.rating).toFixed(1)}</span>`;

    card.append(topDiv, img, footer);
    list.appendChild(card);
  });
}

function setupAvatar() {
  const img = document.querySelector(".avatar-img");
  if (!img) return;
  img.onerror = () => { img.style.display = "none"; };
}

document.addEventListener("DOMContentLoaded", () => {
  fillProfile();
  fillGames();
  setupAvatar();
});
