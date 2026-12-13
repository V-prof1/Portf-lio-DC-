// @ts-nocheck
function fillProfile() {
  document.getElementById("p-name").textContent = profile.name;
  
  // Agora ele usa o link exato que você me mandou
  const robloxLink = `<a href="${profile.profileUrl}" target="_blank" class="roblox-link">@${profile.robloxUser}</a>`;
  document.getElementById("p-roblox").innerHTML = robloxLink;
  
  if(profile.country) document.getElementById("p-country").textContent = profile.country;
  if(profile.zodiac) document.getElementById("p-zodiac").textContent = profile.zodiac;
  if(profile.birthday) document.getElementById("p-birthday").textContent = `🎂 ${profile.birthday}`;
}

// Função que busca a imagem direto da API do Roblox usando RoProxy
async function fetchGameImage(link, imgElement) {
  try {
    const match = link.match(/\/games\/(\d+)/);
    if (!match) return; 
    const placeId = match[1];

    // 1. Descobre o Universe ID usando o RoProxy (contorna o CORS do GitHub Pages)
    const uniRes = await fetch(`https://apis.roproxy.com/universes/v1/places/${placeId}/universe`);
    const uniData = await uniRes.json();
    if (!uniData.universeId) return;
    const universeId = uniData.universeId;

    // 2. Pede a foto oficial do jogo usando o RoProxy
    const thumbRes = await fetch(`https://thumbnails.roproxy.com/v1/games/multiget/thumbnails?universeIds=${universeId}&size=512x512&format=Png&isCircular=false`);
    const thumbData = await thumbRes.json();

    // 3. Aplica a imagem no card
    if (thumbData.data && thumbData.data[0] && thumbData.data[0].thumbnails && thumbData.data[0].thumbnails[0]) {
      imgElement.src = thumbData.data[0].thumbnails[0].imageUrl;
      imgElement.style.opacity = "1";
    }
  } catch (error) {
    console.log("Não foi possível carregar a imagem:", error);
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
    
    // Imagem provisória escura (caso a real demore 1 segundo para carregar)
    img.src = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100%25' height='100%25'%3E%3Crect width='100%25' height='100%25' fill='%231c1c21'/%3E%3C/svg%3E";
    
    // Chama a API do Roblox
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
