(function(){
  "use strict";
  const instruments=[
    {id:"AAPL",label:"Apple · stock",tv:"NASDAQ:AAPL",unit:"shares"},
    {id:"MSFT",label:"Microsoft · stock",tv:"NASDAQ:MSFT",unit:"shares"},
    {id:"SPY",label:"S&P 500 ETF",tv:"AMEX:SPY",unit:"shares"},
    {id:"SPX",label:"S&P 500 index",tv:"TVC:SPX",unit:"virtual index units ($1 per point)"},
    {id:"EURUSD",label:"Euro / US dollar · forex",tv:"OANDA:EURUSD",unit:"euros"},
    {id:"XAUUSD",label:"Gold · spot",tv:"OANDA:XAUUSD",unit:"troy ounces"},
    {id:"BTCUSD",label:"Bitcoin · crypto",tv:"COINBASE:BTCUSD",unit:"BTC"}
  ];
  const START=100000,FEE=.001,KEY="bailey.market-practice.v1";
  const fresh=()=>({version:1,cash:START,positions:{},orders:[]});
  const valid=n=>Number.isFinite(n)&&n>0&&n<=1e9;
  function trade(account,id,side,qty,price,at=new Date().toISOString()){
    if(!instruments.some(i=>i.id===id)||!["buy","sell"].includes(side)||!valid(qty)||!valid(price))
      return "Enter a valid quantity and price.";
    const value=qty*price,fee=value*FEE,p=account.positions[id];
    if(!Number.isFinite(value)||!Number.isFinite(fee))return "Order is too large.";
    if(side==="buy"){
      if(value+fee>account.cash)return "Insufficient virtual cash, including the fee.";
      account.cash-=value+fee;
      account.positions[id]={qty:(p?.qty||0)+qty,cost:(p?.cost||0)+value+fee,mark:price,markedAt:at};
    }else{
      if(!p||qty>p.qty)return "You cannot sell more than your open quantity.";
      const remaining=p.qty-qty;
      account.cash+=value-fee;
      if(remaining===0)delete account.positions[id];
      else account.positions[id]={qty:remaining,cost:p.cost*remaining/p.qty,mark:price,markedAt:at};
    }
    account.orders.unshift({id,side,qty,price,fee,at});
    account.orders=account.orders.slice(0,500);
    return "";
  }
  function equity(account){
    return account.cash+Object.values(account.positions).reduce((sum,p)=>sum+p.qty*p.mark,0);
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={fresh,trade,equity,instruments};
  if(typeof document==="undefined")return;
  const $=id=>document.getElementById(id),select=$("practice-symbol"),quote=$("quote"),status=$("order-status");
  const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n);
  const priceText=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:8}).format(n);
  const number=n=>new Intl.NumberFormat("en-US",{maximumFractionDigits:8}).format(n);
  const signed=n=>(n>0?"+":"")+money(n);
  let account=fresh(),storageOK=true;
  try{
    const a=JSON.parse(localStorage.getItem(KEY)||"null");
    if(a&&a.version===1&&Number.isFinite(a.cash)&&a.cash>=0&&a.positions&&Array.isArray(a.orders)){
      const positions={};
      for(const i of instruments){const p=a.positions[i.id];
        if(p&&Number.isFinite(p.qty)&&p.qty>0&&Number.isFinite(p.cost)&&p.cost>=0&&valid(p.mark))
          positions[i.id]={qty:p.qty,cost:p.cost,mark:p.mark,markedAt:String(p.markedAt||"")};
      }
      const orders=a.orders.filter(o=>o&&instruments.some(i=>i.id===o.id)&&["buy","sell"].includes(o.side)&&valid(o.qty)&&valid(o.price)&&Number.isFinite(o.fee)&&!isNaN(Date.parse(o.at))).slice(0,500);
      account={version:1,cash:a.cash,positions,orders};
    }
  }catch(e){storageOK=false;}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(account));storageOK=true;}catch(e){storageOK=false;}}
  function message(s){status.textContent=s+(storageOK?"":" Browser storage is unavailable, so this session may not be saved.");}
  function cell(row,value,cls){const c=document.createElement("td");c.textContent=value;if(cls)c.className=cls;row.append(c);}
  function empty(body,cols,label){const r=document.createElement("tr"),c=document.createElement("td");c.colSpan=cols;c.textContent=label;body.append(r);r.append(c);}
  function tone(n){return n>0?"positive":n<0?"negative":"";}
  function render(){
    const eq=equity(account),pl=eq-START;
    $("equity").textContent=money(eq);$("cash").textContent=money(account.cash);
    $("pnl").textContent=signed(pl);$("pnl").className=tone(pl);
    const positions=$("positions");positions.replaceChildren();
    const ids=Object.keys(account.positions);
    if(!ids.length)empty(positions,6,"No open positions yet.");
    for(const id of ids){
      const p=account.positions[id],r=document.createElement("tr"),pl=p.qty*p.mark-p.cost;
      cell(r,id);cell(r,number(p.qty));cell(r,priceText(p.cost/p.qty));
      cell(r,priceText(p.mark));cell(r,p.markedAt&&!isNaN(Date.parse(p.markedAt))?new Date(p.markedAt).toLocaleString():"Unknown");
      cell(r,signed(pl),tone(pl));positions.append(r);
    }
    const history=$("history");history.replaceChildren();
    if(!account.orders.length)empty(history,6,"No paper orders yet.");
    for(const o of account.orders){
      const r=document.createElement("tr");cell(r,new Date(o.at).toLocaleString());cell(r,o.id);
      cell(r,o.side==="buy"?"Buy":"Sell");cell(r,number(o.qty));cell(r,priceText(o.price));cell(r,money(o.fee));history.append(r);
    }
  }
  function chart(){
    const i=instruments.find(x=>x.id===select.value);quote.value="";
    $("chart-link").href="https://www.tradingview.com/chart/?symbol="+encodeURIComponent(i.tv);
    const host=$("tv-chart"),widget=document.createElement("div");widget.className="tradingview-widget-container__widget";
    const credit=document.createElement("div");credit.className="tv-credit";credit.append("Chart by ");
    const a=document.createElement("a");a.href="https://www.tradingview.com/";a.target="_blank";a.rel="noopener noreferrer";a.textContent="TradingView";credit.append(a);
    const script=document.createElement("script");script.type="text/javascript";script.async=true;
    script.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.textContent=JSON.stringify({autosize:true,symbol:i.tv,interval:"5",timezone:"Etc/UTC",theme:"light",style:"1",locale:"en",allow_symbol_change:false,hide_side_toolbar:false,calendar:false,support_host:"https://www.tradingview.com"});
    host.replaceChildren(widget,credit,script);
    $("quantity").placeholder="Quantity in "+i.unit;
    message("Selected "+i.id+". Enter the chart price for your next action.");
  }
  for(const i of instruments){const o=document.createElement("option");o.value=i.id;o.textContent=i.label;select.append(o);}
  select.addEventListener("change",chart);
  $("order-form").addEventListener("submit",e=>{
    e.preventDefault();const side=e.submitter?.value;if(!side)return;
    const id=select.value,qty=Number($("quantity").value),price=Number(quote.value);
    const error=trade(account,id,side,qty,price);if(error){message(error);return;}
    save();render();quote.value="";message("Paper "+side+" recorded for "+number(qty)+" "+id+".");
  });
  $("mark-price").addEventListener("click",()=>{
    const p=account.positions[select.value],price=Number(quote.value);
    if(!p){message("There is no open position for this instrument.");return;}
    if(!valid(price)){message("Enter a valid chart price first.");return;}
    p.mark=price;p.markedAt=new Date().toISOString();save();render();quote.value="";message("Valuation updated for "+select.value+".");
  });
  $("reset-account").addEventListener("click",()=>{$("reset-confirm").hidden=false;});
  $("reset-no").addEventListener("click",()=>{$("reset-confirm").hidden=true;});
  $("reset-yes").addEventListener("click",()=>{account=fresh();save();render();$("reset-confirm").hidden=true;quote.value="";$("quantity").value="";message("Practice account reset.");});
  render();chart();
})();
