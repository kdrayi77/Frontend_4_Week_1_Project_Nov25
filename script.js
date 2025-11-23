const API_URL = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false';

let rawData = [];
let viewData = [];
let marketCapDesc = true;
let percentDesc = true;

const tableBody = document.getElementById('tableBody');
const status = document.getElementById('status');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const sortMarketCapBtn = document.getElementById('sortMarketCapBtn');
const sortPercentBtn = document.getElementById('sortPercentBtn');
const fetchThenBtn = document.getElementById('fetchThenBtn');
const fetchAsyncBtn = document.getElementById('fetchAsyncBtn');

function fmtNum(n){return n?.toLocaleString(undefined,{maximumFractionDigits:2}) || '-';}
function fmtCurrency(n){return '$'+(n?.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})||'-');}

function renderTable(data){
  viewData = data.slice();
  tableBody.innerHTML = '';
  if (!data.length) return tableBody.innerHTML = '<tr><td colspan="6" class="muted">No records to show.</td></tr>';
  data.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="flex"><img class="icon" src="${item.image}" alt="${item.name}"/> <div><div>${item.name}</div><div class="muted small">id: ${item.id}</div></div></td>
      <td class="small">${item.symbol.toUpperCase()}</td>
      <td class="right">${fmtCurrency(item.current_price)}</td>
      <td class="right ${item.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}">${item.price_change_percentage_24h?.toFixed(2) + '%' || '-'}</td>
      <td class="right small">${fmtNum(item.market_cap)}</td>
      <td class="right small">${fmtNum(item.total_volume)}</td>`;
    tableBody.appendChild(tr);
  });
}

function applySearchFilter(query){
  const q = query.trim().toLowerCase();
  if (!q) return renderTable(rawData);
  renderTable(rawData.filter(item => item.name.toLowerCase().includes(q) || item.symbol.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)));
}

function sortByMarketCap(){
  viewData.sort((a,b)=> marketCapDesc ? b.market_cap - a.market_cap : a.market_cap - b.market_cap);
  marketCapDesc = !marketCapDesc;
  sortMarketCapBtn.textContent = `Sort by Market Cap ${marketCapDesc ? '↓' : '↑'}`;
  renderTable(viewData);
}

function sortByPercent(){
  viewData.sort((a,b)=> percentDesc ? (b.price_change_percentage_24h||0)-(a.price_change_percentage_24h||0) : (a.price_change_percentage_24h||0)-(b.price_change_percentage_24h||0));
  percentDesc = !percentDesc;
  sortPercentBtn.textContent = `Sort by 24h % ${percentDesc ? '↓' : '↑'}`;
  renderTable(viewData);
}

function fetchUsingThen(){
  status.innerHTML = 'Fetching with .then <span class="spinner"></span>';
  fetch(API_URL)
    .then(res => {if(!res.ok) throw new Error(res.status); return res.json();})
    .then(data => {
      rawData = data.map(obj => ({...obj}));
      status.innerHTML = 'Data fetched using .then';
      renderTable(rawData);
    })
    .catch(err => status.innerHTML = 'Error: '+err.message);
}

async function fetchUsingAsync(){
  try{
    status.innerHTML = 'Fetching with async/await <span class="spinner"></span>';
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error(res.status);
    rawData = (await res.json()).map(obj => ({...obj}));
    status.innerHTML = 'Data fetched using async/await';
    renderTable(rawData);
  } catch(err){status.innerHTML = 'Error: '+err.message;}
}

searchBtn.addEventListener('click',()=>applySearchFilter(searchInput.value));
searchInput.addEventListener('keydown',e=>e.key==='Enter'&&applySearchFilter(searchInput.value));
resetBtn.addEventListener('click',()=>{searchInput.value=''; renderTable(rawData);});
sortMarketCapBtn.addEventListener('click',sortByMarketCap);
sortPercentBtn.addEventListener('click',sortByPercent);
fetchThenBtn.addEventListener('click',fetchUsingThen);
fetchAsyncBtn.addEventListener('click',fetchUsingAsync);

fetchUsingAsync();
