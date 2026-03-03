/* ===============================
   BANK CONFIGURATION
   =============================== */
const banks = [
  { name:"State Bank of India",   shortName:"SBI",     code:"SBI",  ifsc:"SBIN0014052", theme:"sbi",    tagline:"The Banker to Every Indian",    address:"Corporate Centre, Madame Cama Road, Mumbai – 400 021",        phone:"1800 1234",     cin:"L99999MH1955GOI009476" },
  { name:"Canara Bank",           shortName:"Canara",  code:"CAN",  ifsc:"CNRB0001321", theme:"canara", tagline:"Together We Can",               address:"112, J.C. Road, Bengaluru – 560 002",                         phone:"1800 425 0018",  cin:"L65110KA1906GOI000000" },
  { name:"Union Bank of India",   shortName:"Union",   code:"UBI",  ifsc:"UBIN0559003", theme:"union",  tagline:"Good People to Bank With",      address:"239, Vidhan Bhavan Marg, Nariman Point, Mumbai – 400 021",   phone:"1800 22 2244",   cin:"L65191MH1919GOI000693" },
  { name:"Indian Bank",           shortName:"IndBank", code:"IND",  ifsc:"IDIB000B001", theme:"indian", tagline:"Your Own Bank",                 address:"254-260, Avvai Shanmugam Salai, Royapettah, Chennai – 600 014", phone:"1800 425 00000", cin:"L65191TN1907GOI007608" },
  { name:"Punjab National Bank",  shortName:"PNB",     code:"PNB",  ifsc:"PUNB0503100", theme:"pnb",    tagline:"The Name You Can Bank Upon",    address:"Plot No. 4, Sector 10, Dwarka, New Delhi – 110 075",          phone:"1800 180 2222",  cin:"L65191DL1894GOI002474" },
  { name:"Bank of Baroda",        shortName:"BoB",     code:"BOB",  ifsc:"BARB0UPBARO", theme:"bob",    tagline:"India's International Bank",    address:"Baroda Corporate Centre, C-26, G-Block, BKC, Mumbai – 400 051", phone:"1800 5700",   cin:"L99999GJ1908GOI000145" },
  { name:"HDFC Bank",             shortName:"HDFC",    code:"HDFC", ifsc:"HDFC0000387", theme:"hdfc",   tagline:"We Understand Your World",      address:"HDFC Bank House, Senapati Bapat Marg, Lower Parel, Mumbai – 400 013", phone:"1800 202 6161", cin:"L65920MH1994PLC080618" },
  { name:"ICICI Bank",            shortName:"ICICI",   code:"ICIC", ifsc:"ICIC0006754", theme:"icici",  tagline:"Khayal Apka",                   address:"ICICI Bank Tower, BKC, Mumbai – 400 051",                    phone:"1800 1080",      cin:"L65190GJ1994PLC021012" },
  { name:"Axis Bank",             shortName:"Axis",    code:"AXIS", ifsc:"UTIB0010045", theme:"axis",   tagline:"Badhte Ka Naam Zindagi",        address:"Axis House, C-2, Wadia International Centre, Mumbai – 400 025", phone:"1860 419 5555", cin:"L65110GJ1993PLC020769" },
  { name:"Central Bank of India", shortName:"CBI",     code:"CBI",  ifsc:"CBIN0010004", theme:"cbi",    tagline:"Build A Better Life Around Us", address:"Chander Mukhi, Nariman Point, Mumbai – 400 021",             phone:"1800 200 1911",  cin:"L65191MH1911GOI011931" }
];

/* ===============================
   SAVE & REDIRECT
   =============================== */
function saveAndRedirect() {
  const fields = {
    name:        document.getElementById("name").value.trim(),
    dob:         document.getElementById("dob").value,
    email:       document.getElementById("email").value.trim(),
    mobile:      document.getElementById("mobile").value.trim(),
    address:     document.getElementById("address").value.trim(),
    accountType: document.getElementById("accountType").value,
    branch:      document.getElementById("branch").value.trim()
  };
  for (const [, v] of Object.entries(fields)) {
    if (!v) { alert("Please fill all fields."); return; }
  }
  localStorage.setItem("formData", JSON.stringify(fields));
  window.location.href = "forms.html";
}

/* ===============================
   HELPERS
   =============================== */
function fp(n)  { return Number(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}); }
function fmt(n) { return "Rs." + fp(n); }
function pad2(n){ return String(n).padStart(2,"0"); }
function genAcc(){ let s=""; for(let i=0;i<12;i++) s+=Math.floor(Math.random()*10); return s; }

function stmtDates(){
  const now=new Date(), from=new Date(now);
  from.setMonth(now.getMonth()-3);
  const lo={day:"2-digit",month:"short",year:"numeric"};
  const sn={day:"2-digit",month:"2-digit",year:"numeric"};
  return {
    from:  from.toLocaleDateString("en-IN",lo),
    to:    now.toLocaleDateString("en-IN",lo),
    fromS: from.toLocaleDateString("en-IN",sn).replace(/\//g,"/"),
    toS:   now.toLocaleDateString("en-IN",sn).replace(/\//g,"/"),
    today: now.toLocaleDateString("en-IN",lo),
    stmtNum: Math.floor(Math.random()*15)+1
  };
}

/* ===============================
   RANDOM TRANSACTIONS
   =============================== */
function generateTransactions(){
  const cd=["SALARY CREDIT/NEFT","UPI CREDIT/PhonePe","RTGS INWARD","INTEREST CREDIT","DIVIDEND CREDIT","IMPS INWARD","FD MATURITY","CHEQUE DEPOSIT","CASH DEPOSIT","NEFT INWARD"];
  const dd=["ATM WDL/CARD xx4521","UPI DEBIT/GPay","EMI AUTO DEBIT","UTILITY BILL/BESCOM","LIC PREMIUM/NACH","AMAZON PAY/UPI","RTGS OUTWARD","MOBILE RECHARGE","SIP/NACH","FUEL/CARD xx4521"];
  const now=new Date(), from=new Date(now);
  from.setMonth(now.getMonth()-3);
  let bal=40000+Math.floor(Math.random()*80000);
  const open=bal, count=12+Math.floor(Math.random()*5), step=Math.floor(90/count);
  const rows=[]; let tcr=0,tdr=0;
  for(let i=0;i<count;i++){
    const d=new Date(from); d.setDate(d.getDate()+i*step+Math.floor(Math.random()*2));
    const isCr=Math.random()>0.44;
    const amt=(Math.floor(Math.random()*490)+1)*100;
    if(isCr){ bal+=amt; tcr+=amt; } else if(bal-amt>500){ bal-=amt; tdr+=amt; } else { bal+=amt; tcr+=amt; }
    const lo={day:"2-digit",month:"short",year:"numeric"};
    rows.push({
      date: d.toLocaleDateString("en-IN",lo),
      dmy:  pad2(d.getDate())+"/"+pad2(d.getMonth()+1)+"/"+d.getFullYear(),
      desc: isCr ? cd[Math.floor(Math.random()*cd.length)] : dd[Math.floor(Math.random()*dd.length)],
      chq:  !isCr ? Math.floor(Math.random()*900000+100000)+"" : "",
      ref:  "REF"+Math.random().toString(36).substring(2,10).toUpperCase(),
      credit:isCr?amt:0, debit:!isCr?amt:0, bal, type:isCr?"CR":"DR"
    });
  }
  return {rows,open,close:bal,tcr,tdr};
}

/* ==========================================================
   ① SBI → COMMONWEALTH BANK EXACT FORMAT
   - Top-left: Bank name, ABN line, address (small)
   - Barcode line
   - Customer name + address block
   - Top-right: "Your Statement" in large yellow italic
   - Info table: Statement No, Account Number, Statement Period, Closing Balance, Enquiries
   - Horizontal rule
   - Product name as section heading: "Smart Access" / Savings Account
   - Note about account holder
   - Transaction table: Date | Transaction | Debit | Credit | Balance
   ========================================================== */
function buildSBI(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="cw-date">${t.date}</td>
      <td class="cw-desc">${t.desc}${t.chq?'<br><span class="cw-sub">Ref: '+t.chq+'</span>':''}</td>
      <td class="cw-amt">${t.debit?fp(t.debit):""}</td>
      <td class="cw-amt">${t.credit?fp(t.credit):""}</td>
      <td class="cw-amt cw-bal">${fp(t.bal)} ${t.type}</td>
    </tr>`;
  });
  return `<div class="stmt cw-stmt">
    <div class="cw-top">
      <div class="cw-topleft">
        <div class="cw-bank-name"><strong>State Bank</strong> of India</div>
        <div class="cw-small">CIN ${bank.cin} &nbsp; IFSC ${bank.ifsc}</div>
        <div class="cw-small">${bank.address}</div>
        <div class="cw-barcode">||| | |||| ||| |||| ||||| ||| ||</div>
        <div class="cw-cust-block">
          <div class="cw-cust-name">${d.name.toUpperCase()}</div>
          <div class="cw-cust-addr">${d.address}</div>
        </div>
      </div>
      <div class="cw-topright">
        <div class="cw-ys">Your Statement</div>
        <table class="cw-info-table">
          <tr><td class="cw-ik">Statement ${dates.stmtNum}</td><td class="cw-iv">(Page 1 of 1)</td></tr>
          <tr class="cw-sep"><td colspan="2"></td></tr>
          <tr><td class="cw-ik">Account Number</td><td class="cw-iv">${acc}</td></tr>
          <tr><td class="cw-ik">Statement Period</td><td class="cw-iv">${dates.from} – ${dates.to}</td></tr>
          <tr><td class="cw-ik">Closing Balance</td><td class="cw-iv cw-bal-val">${fmt(data.close)} CR</td></tr>
          <tr><td class="cw-ik">Enquiries</td><td class="cw-iv">${bank.phone}</td></tr>
        </table>
      </div>
    </div>
    <div class="cw-divider"></div>
    <div class="cw-product-section">
      <div class="cw-product-name">${d.accountType}</div>
      <p class="cw-product-desc">Enjoy the convenience and security of managing your account anytime, anywhere through SBI YONO and NetBanking.</p>
      <p class="cw-note-line"><strong>Name:</strong>&nbsp; ${d.name}</p>
      <p class="cw-note-line" style="margin-top:4px">Have you checked your statement today? For more information about each transaction, log on to SBI NetBanking or the YONO app. For queries contact us on the details above.</p>
    </div>
    <table class="cw-txn-table">
      <thead>
        <tr class="cw-thead">
          <th class="cw-date">Date</th>
          <th>Transaction</th>
          <th class="cw-amt">Debit</th>
          <th class="cw-amt">Credit</th>
          <th class="cw-amt">Balance</th>
        </tr>
      </thead>
      <tbody>
        <tr class="cw-opening-row">
          <td class="cw-date">${dates.from}</td>
          <td><strong>${dates.to.split(" ")[2]} OPENING BALANCE</strong></td>
          <td></td><td></td>
          <td class="cw-amt cw-bal">${fp(data.open)} CR</td>
        </tr>
        ${rows}
      </tbody>
    </table>
    <div class="cw-footer">This is a computer-generated statement and does not require a signature. &nbsp;|&nbsp; onlinesbi.sbi &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ② CANARA → BANK OF AMERICA EXACT FORMAT
   - Top-left: Bold bank name + PO Box address block
   - Center: "Customer service information" panel with phone/web/address
   - Customer name + address (left, below bank info)
   - "Your BofA Core Checking" style product heading
   - "for [period]  Account Number: XXXX"
   - Account holder name
   - "Account Summary" in red/accent heading
   - Summary table: left-label, right-value with lines (no full borders)
   - "Here's a tip" section
   ========================================================== */
function buildCanara(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="ba-date">${t.date}</td>
      <td class="ba-desc">${t.desc}</td>
      <td class="ba-ref">${t.ref}</td>
      <td class="ba-amt">${t.credit?fp(t.credit):""}</td>
      <td class="ba-amt ba-dr">${t.debit?fp(t.debit):""}</td>
      <td class="ba-amt ba-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  return `<div class="stmt ba-stmt">
    <div class="ba-top">
      <div class="ba-topleft">
        <div class="ba-bank-name">Canara Bank</div>
        <div class="ba-bank-addr">P.O. Box 1000</div>
        <div class="ba-bank-addr">Bengaluru, KA 560002</div>
      </div>
      <div class="ba-svc-panel">
        <div class="ba-svc-title">Customer service information</div>
        <div class="ba-svc-row"><span class="ba-svc-icon">&#128222;</span> Customer service &nbsp;<strong>${bank.phone}</strong></div>
        <div class="ba-svc-row"><span class="ba-svc-icon">&#128222;</span> SMS Banking &nbsp;<strong>CANARA</strong></div>
        <div class="ba-svc-row"><span class="ba-svc-icon">&#127760;</span> canarabank.in</div>
        <div class="ba-svc-row"><span class="ba-svc-icon">&#9993;</span> Canara Bank, ${bank.address}</div>
      </div>
    </div>
    <div class="ba-cust-block">
      <div class="ba-cust-name">${d.name}</div>
      <div class="ba-cust-addr">${d.address}</div>
    </div>
    <div class="ba-product-title">Your Canara ${d.accountType}</div>
    <div class="ba-product-sub">for ${dates.from} to ${dates.to} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Account Number: ${acc}</div>
    <div class="ba-holder-name">${d.name}</div>
    <div class="ba-section-head">Account Summary</div>
    <table class="ba-sum-table">
      <tr><td>Beginning balance on ${dates.from}</td><td class="ba-amt">${fp(data.open)}</td></tr>
      <tr><td>Deposits and other additions</td><td class="ba-amt ba-cr">${fp(data.tcr)}</td></tr>
      <tr><td>ATM and debit card subtractions</td><td class="ba-amt ba-dr">-${fp(data.tdr)}</td></tr>
      <tr><td>Service fees</td><td class="ba-amt">0.00</td></tr>
      <tr class="ba-closing-row"><td><strong>Ending balance on ${dates.to}</strong></td><td class="ba-amt ba-bold">${fp(data.close)}</td></tr>
    </table>
    <div class="ba-tip-box">
      <strong>Here's a tip</strong><br>
      Don't miss important account notifications – keep your contact information updated. Log on to Canara NetBanking or visit your nearest branch to update your profile and set up alerts.
    </div>
    <div class="ba-section-head" style="margin-top:18px">Transaction Details</div>
    <table class="ba-txn-table">
      <thead><tr>
        <th class="ba-date">Date</th><th>Description</th><th class="ba-ref">Reference</th>
        <th class="ba-amt">Credit</th><th class="ba-amt">Debit</th><th class="ba-amt">Balance</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="ba-footer">Canara Bank &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; IFSC: ${bank.ifsc} &nbsp;|&nbsp; Branch: ${d.branch} &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ③ UNION BANK → TRUIST / BB&T EXACT FORMAT
   - Top-left: Bank name bold + tagline
   - Top-right: "Contact us" with phone + website + address
   - Thick red horizontal rule
   - "Your consolidated statement  For MM/DD/YYYY"
   - Info box: "Do more with digital banking"
   - "Summary of your accounts" — table with ACCOUNT NAME | ACCOUNT NUMBER | BALANCE | DETAILS ON
   - "Checking and money market savings accounts" section header
   - Account name + number bold
   - Sub-summary table (previous balance, withdrawals, new balance, avg balance)
   - Checks sub-table (DATE | CHECK# | AMOUNT columns x2)
   ========================================================== */
function buildUnion(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="bb-date">${t.dmy}</td>
      <td class="bb-chq">${t.chq||"—"}</td>
      <td class="bb-desc">${t.desc}</td>
      <td class="bb-amt bb-cr">${t.credit?fp(t.credit):""}</td>
      <td class="bb-amt bb-dr">${t.debit?fp(t.debit):""}</td>
      <td class="bb-amt bb-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  const avgBal=fp((data.open+data.close)/2);
  return `<div class="stmt bb-stmt">
    <div class="bb-top">
      <div class="bb-topleft">
        <div class="bb-bank-name">Union Bank of India</div>
        <div class="bb-tagline">${bank.tagline}</div>
      </div>
      <div class="bb-contact">
        <div class="bb-contact-head">Contact us</div>
        <div class="bb-contact-line"><strong>${bank.phone}</strong> or</div>
        <div class="bb-contact-line">(800) 226-5228</div>
        <div class="bb-contact-line">&#127760; unionbankofindia.co.in</div>
        <div class="bb-contact-line">${bank.address}</div>
      </div>
    </div>
    <div class="bb-red-rule"></div>
    <div class="bb-consolidated-line">Your consolidated statement &nbsp;&nbsp;&nbsp;&nbsp; For ${dates.fromS}</div>
    <div class="bb-digital-box">
      <strong>Do more with digital banking</strong><br>
      Bank without leaving home. Check your account balances, make transfers, pay bills via Union Bank Mobile App. Union Bank, Member DICGC.
    </div>
    <div class="bb-sum-title">Summary of your accounts</div>
    <table class="bb-sum-table">
      <thead><tr><th>ACCOUNT NAME</th><th>ACCOUNT NUMBER</th><th class="bb-amt">BALANCE (Rs.)</th><th>DETAILS ON</th></tr></thead>
      <tbody>
        <tr><td>${d.accountType}</td><td class="bb-mono">${acc}</td><td class="bb-amt bb-bold">${fp(data.close)}</td><td>page 1</td></tr>
      </tbody>
    </table>
    <div class="bb-section-title">Checking and money market savings accounts</div>
    <div class="bb-acct-name">&#9632; ${d.accountType.toUpperCase()} &nbsp; ${acc}</div>
    <div class="bb-acct-summary-wrap">
      <table class="bb-acct-sum">
        <tr><td>Your previous balance as of ${dates.from}</td><td class="bb-amt">${fp(data.open)}</td></tr>
        <tr><td>Total Credits</td><td class="bb-amt bb-cr">+ ${fp(data.tcr)}</td></tr>
        <tr><td>Other withdrawals, debits and service charges</td><td class="bb-amt bb-dr">- ${fp(data.tdr)}</td></tr>
        <tr class="bb-newbal-row"><td>Your new balance as of ${dates.to}</td><td class="bb-amt">= ${fp(data.close)}</td></tr>
      </table>
      <div class="bb-avg-bal">Average Posted Balance in Statement Cycle &nbsp;&nbsp; <strong>Rs. ${avgBal}</strong></div>
    </div>
    <div class="bb-checks-head">Account Details</div>
    <table class="bb-txn-table">
      <thead><tr>
        <th class="bb-date">Date</th><th class="bb-chq">Chq/Ref No.</th><th>Description</th>
        <th class="bb-amt">Credit</th><th class="bb-amt">Debit</th><th class="bb-amt">Balance</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bb-footer">Union Bank of India &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ④ INDIAN BANK → BNI EXACT FORMAT
   - Top-left: BNI-style logo box (orange square icon + bank name)
   - Top-right: "Statement of Account" / "Personal Current Account"
   - Grid of bordered fields: CUSTOMER NAME | BRANCH NAME
   - ADDRESS | CARD NUMBER
   - Below: OPENING BALANCE | TOTAL CREDIT | TOTAL DEBIT | CLOSING BALANCE fields
   - IFSC | ACCOUNT NUMBER | PERIOD | PAGE
   - Blue-header transaction table: Date | Reference | Transaction Description | Credit | Debit | Balance
   ========================================================== */
function buildIndian(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="bn-date">${t.dmy}</td>
      <td class="bn-ref">${t.ref}</td>
      <td class="bn-desc">${t.desc}</td>
      <td class="bn-amt bn-cr">${t.credit?fp(t.credit):""}</td>
      <td class="bn-amt bn-dr">${t.debit?fp(t.debit):""}</td>
      <td class="bn-amt bn-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  return `<div class="stmt bn-stmt">
    <div class="bn-header">
      <div class="bn-logo-wrap">
        <div class="bn-logo-icon">IB</div>
        <div class="bn-logo-text">
          <div class="bn-bank-name">Indian Bank</div>
          <div class="bn-bank-sub">${bank.tagline} &nbsp;|&nbsp; ${bank.address}</div>
        </div>
      </div>
      <div class="bn-header-right">
        <div class="bn-stmt-of">Statement of Account</div>
        <div class="bn-stmt-type">${d.accountType}</div>
      </div>
    </div>
    <!-- BNI-style bordered info grid -->
    <table class="bn-info-table">
      <tr>
        <td class="bn-cell" style="width:30%"><div class="bn-label">CUSTOMER NAME</div><div class="bn-val">${d.name}</div></td>
        <td class="bn-cell" style="width:70%" colspan="3"><div class="bn-label">ADDRESS</div><div class="bn-val">${d.address}</div></td>
      </tr>
      <tr>
        <td class="bn-cell"><div class="bn-label">BRANCH NAME</div><div class="bn-val">${d.branch}</div></td>
        <td class="bn-cell"><div class="bn-label">CARD NUMBER</div><div class="bn-val bn-mono">${acc.substring(0,4)}-${acc.substring(4,8)}-${acc.substring(8,12)}</div></td>
        <td class="bn-cell"><div class="bn-label">ACCOUNT NUMBER</div><div class="bn-val bn-mono">${acc}</div></td>
        <td class="bn-cell"><div class="bn-label">PERIOD</div><div class="bn-val">${dates.fromS}</div></td>
      </tr>
      <tr>
        <td class="bn-cell"><div class="bn-label">OPENING BALANCE</div><div class="bn-val">${fp(data.open)}</div></td>
        <td class="bn-cell"><div class="bn-label">TOTAL CREDIT</div><div class="bn-val bn-cr">${fp(data.tcr)}</div></td>
        <td class="bn-cell"><div class="bn-label">TOTAL DEBIT</div><div class="bn-val bn-dr">${fp(data.tdr)}</div></td>
        <td class="bn-cell"><div class="bn-label">CLOSING BALANCE</div><div class="bn-val bn-bold">${fp(data.close)}</div></td>
      </tr>
      <tr>
        <td class="bn-cell"><div class="bn-label">IFSC CODE</div><div class="bn-val bn-mono">${bank.ifsc}</div></td>
        <td class="bn-cell"><div class="bn-label">MOBILE</div><div class="bn-val">${d.mobile}</div></td>
        <td class="bn-cell"><div class="bn-label">EMAIL</div><div class="bn-val">${d.email}</div></td>
        <td class="bn-cell"><div class="bn-label">PAGE</div><div class="bn-val">1 of 1</div></td>
      </tr>
    </table>
    <table class="bn-txn-table">
      <thead><tr>
        <th class="bn-date">Date</th><th>Reference</th><th>Transaction Description</th>
        <th class="bn-amt">Credit</th><th class="bn-amt">Debit</th><th class="bn-amt">Balance</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bn-footer">Indian Bank &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone} &nbsp;|&nbsp; www.indianbank.in &nbsp;|&nbsp; CIN: ${bank.cin}</div>
  </div>`;
}

/* ==========================================================
   ⑤ PNB → FIRST CITIZENS BANK EXACT FORMAT
   - Top-left logo area: Bank name + address + firstcitizensbank@domain style
   - Right side: "STATEMENT OF ACCOUNT" bold
   - Below logo: Account Number, Statement Date, Period Covered (stacked label:value)
   - Customer name + address block (left)
   - Right column: Opening Balance, Total Credit Amount, Total Debit Amount, Closing Balance, Account Type, No. of Transactions
   - Horizontal rule
   - "Transactions" section heading
   - Clean table: Date | Description | Credit | Debit | Balance
   - "--- End of Transactions ---" footer row
   - Empty striped rows at bottom (like template)
   ========================================================== */
function buildPNB(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="fc-date">${t.dmy}</td>
      <td class="fc-desc">${t.desc}</td>
      <td class="fc-amt fc-cr">${t.credit?fp(t.credit):""}</td>
      <td class="fc-amt fc-dr">${t.debit?fp(t.debit):""}</td>
      <td class="fc-amt fc-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  // Empty placeholder rows like the template
  let empties="";
  for(let i=0;i<5;i++) empties+=`<tr class="fc-empty"><td></td><td></td><td></td><td></td><td></td></tr>`;
  return `<div class="stmt fc-stmt">
    <div class="fc-top">
      <div class="fc-logo-col">
        <div class="fc-bank-name">Punjab National Bank</div>
        <div class="fc-bank-addr">Plot No. 4, Sector 10, Dwarka</div>
        <div class="fc-bank-addr">New Delhi – 110 075</div>
        <div class="fc-bank-addr">punjabnationalbank@domain.com</div>
      </div>
      <div class="fc-stmt-label">STATEMENT OF ACCOUNT</div>
    </div>
    <div class="fc-rule"></div>
    <div class="fc-meta-row">
      <div class="fc-meta-left">
        <div class="fc-meta-line"><span class="fc-mk">Account Number:</span><span class="fc-mv fc-mono">${acc}</span></div>
        <div class="fc-meta-line"><span class="fc-mk">Statement Date:</span><span class="fc-mv">${dates.today}</span></div>
        <div class="fc-meta-line"><span class="fc-mk">Period Covered:</span><span class="fc-mv">${dates.fromS} to<br>${dates.toS}</span></div>
        <div class="fc-meta-line"><span class="fc-mk">IFSC Code:</span><span class="fc-mv fc-mono">${bank.ifsc}</span></div>
      </div>
      <div class="fc-meta-cust">
        <div class="fc-cust-name">${d.name}</div>
        <div class="fc-cust-addr">${d.address}</div>
        <div class="fc-cust-addr">${d.branch}</div>
      </div>
      <div class="fc-meta-right">
        <div class="fc-bal-line"><span>Opening Balance:</span><span>${fp(data.open)}</span></div>
        <div class="fc-bal-line"><span>Total Credit Amount:</span><span class="fc-cr">${fp(data.tcr)}</span></div>
        <div class="fc-bal-line"><span>Total Debit Amount:</span><span class="fc-dr">${fp(data.tdr)}</span></div>
        <div class="fc-bal-line fc-closing"><span>Closing Balance:</span><span>${fp(data.close)}</span></div>
        <div class="fc-bal-line"><span>Account Type:</span><span>${d.accountType}</span></div>
        <div class="fc-bal-line"><span>Number of Transactions:</span><span>${data.rows.length}</span></div>
      </div>
    </div>
    <div class="fc-rule"></div>
    <div class="fc-txn-head">Transactions</div>
    <table class="fc-txn-table">
      <thead><tr>
        <th class="fc-date">Date</th><th>Description</th>
        <th class="fc-amt">Credit</th><th class="fc-amt">Debit</th><th class="fc-amt">Balance</th>
      </tr></thead>
      <tbody>
        ${rows}
        <tr class="fc-end-row"><td colspan="5">&nbsp;&nbsp;&nbsp; --- End of Transactions ---</td></tr>
        ${empties}
      </tbody>
    </table>
    <div class="fc-footer">Punjab National Bank &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; ${bank.phone} &nbsp;|&nbsp; www.pnbindia.in</div>
  </div>`;
}

/* ==========================================================
   ⑥ BANK OF BARODA → BBVA EXACT FORMAT
   - Top-left: "BBVA" style large bank name + "formerly..." line
   - Top-right: Statement Period line, Account Number
   - CUSTOMER SERVICE INFORMATION box (right side) with website, service center, hearing impaired, international
   - Customer name + address block (left)
   - CHECKING SUMMARY box: INSTANCES | AMOUNT columns
   - "Your monthly service fee was waived because..." note
   - DEPOSITIS AND ADDITIONS section (note their typo "DEPOSITIS" - we keep "DEPOSITS")
   - DATE | DESCRIPTIONS | AMOUNT table
   - ELECTRONIC WITHDRAWALS section
   - ENDING BALANCE section
   ========================================================== */
function buildBOB(bank,d,acc,data,dates){
  const credits=data.rows.filter(r=>r.credit>0);
  const debits=data.rows.filter(r=>r.debit>0);
  let crRows="", drRows="";
  credits.forEach(t=>{ crRows+=`<tr><td class="bv-date">${t.dmy}</td><td class="bv-desc">${t.desc}</td><td class="bv-amt bv-cr">${fp(t.credit)}</td></tr>`; });
  debits.forEach(t=>{  drRows+=`<tr><td class="bv-date">${t.dmy}</td><td class="bv-desc">${t.desc}</td><td class="bv-amt bv-dr">${fp(t.debit)}</td></tr>`;  });
  return `<div class="stmt bv-stmt">
    <div class="bv-top">
      <div class="bv-topleft">
        <div class="bv-bank-name">Bank of Baroda</div>
        <div class="bv-bank-sub">${bank.tagline}. A Govt. of India Undertaking.</div>
        <div class="bv-bank-sub">${bank.address}</div>
        <div class="bv-cust-block">
          <div>${d.name}</div>
          <div>${d.address}</div>
          <div>${d.mobile}</div>
        </div>
      </div>
      <div class="bv-topright">
        <div class="bv-period">${dates.from}, through ${dates.to}</div>
        <div class="bv-acct">Account Number: &nbsp;<span class="bv-mono">${acc}</span></div>
        <table class="bv-svc-box">
          <tr><td colspan="2" class="bv-svc-title">CUSTOMER SERVICE INFORMATION</td></tr>
          <tr><td class="bv-sk">Web site:</td><td class="bv-sv">www.bankofbaroda.in</td></tr>
          <tr><td class="bv-sk">Service Center:</td><td class="bv-sv">${bank.phone}</td></tr>
          <tr><td class="bv-sk">Hearing Impaired:</td><td class="bv-sv">1800-222-1700</td></tr>
          <tr><td class="bv-sk">Para Espanol:</td><td class="bv-sv">1800-102-4455</td></tr>
          <tr><td class="bv-sk">International Calls:</td><td class="bv-sv">+91-22-6698-5000</td></tr>
        </table>
      </div>
    </div>
    <!-- CHECKING SUMMARY -->
    <table class="bv-check-sum">
      <thead>
        <tr class="bv-sum-head"><th class="bv-sum-title-cell" colspan="3">CHECKING SUMMARY &nbsp;<span class="bv-acct-type">${d.accountType}</span></th></tr>
        <tr><th></th><th class="bv-amt">INSTANCES</th><th class="bv-amt">AMOUNT</th></tr>
      </thead>
      <tbody>
        <tr><td>Beginning Balance</td><td class="bv-amt"></td><td class="bv-amt">${fp(data.open)}</td></tr>
        <tr><td>Deposits and Additions</td><td class="bv-amt">${credits.length}</td><td class="bv-amt bv-cr">${fp(data.tcr)}</td></tr>
        <tr><td>Electronic Withdrawals</td><td class="bv-amt">${debits.length}</td><td class="bv-amt bv-dr">${fp(data.tdr)}</td></tr>
        <tr class="bv-end-bal"><td><strong>Ending Balance</strong></td><td class="bv-amt"><strong>${data.rows.length}</strong></td><td class="bv-amt bv-bold">${fp(data.close)}</td></tr>
      </tbody>
    </table>
    <div class="bv-waive-note">Your monthly service fee was waived because you maintained an average checking balance of Rs. ${fp((data.open+data.close)/2)} or a minimum checking balance of Rs. 5,000.00 or more during the statement period.</div>
    <!-- DEPOSITS -->
    <div class="bv-section-bar">DEPOSITS AND ADDITIONS</div>
    <table class="bv-sec-table">
      <thead><tr><th class="bv-date">DATE</th><th>DESCRIPTION</th><th class="bv-amt">AMOUNT</th></tr></thead>
      <tbody>${crRows}<tr class="bv-total-row"><td colspan="2"><strong>Total Deposits and Additions</strong></td><td class="bv-amt bv-bold">${fp(data.tcr)}</td></tr></tbody>
    </table>
    <!-- WITHDRAWALS -->
    <div class="bv-section-bar">ELECTRONIC WITHDRAWALS</div>
    <table class="bv-sec-table">
      <thead><tr><th class="bv-date">DATE</th><th>DESCRIPTIONS</th><th class="bv-amt">AMOUNT</th></tr></thead>
      <tbody>${drRows}<tr class="bv-total-row"><td colspan="2"><strong>Total Electronic Withdrawals</strong></td><td class="bv-amt bv-bold">${fp(data.tdr)}</td></tr></tbody>
    </table>
    <!-- ENDING BALANCE -->
    <div class="bv-section-bar">ENDING BALANCE</div>
    <table class="bv-sec-table">
      <thead><tr><th class="bv-date">DATE</th><th class="bv-amt">AMOUNT</th></tr></thead>
      <tbody>
        <tr><td>${dates.fromS}</td><td class="bv-amt">${fp(data.open)}</td></tr>
        <tr><td>${dates.toS}</td><td class="bv-amt bv-bold">${fp(data.close)}</td></tr>
      </tbody>
    </table>
    <div class="bv-footer">Bank of Baroda &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone} &nbsp;|&nbsp; CIN: ${bank.cin}</div>
  </div>`;
}

/* ==========================================================
   ⑦ HDFC → CHASE BANK EXACT FORMAT
   - Top-left: Bank name (like "CHASE") large + PO Box + customer address
   - Top-right: Period line, Account Number, CUSTOMER SERVICE INFORMATION box
   - CHECKING SUMMARY table: INSTANCES | AMOUNT
   - Waiver note paragraph
   - DEPOSIT AND ADDITIONS section
   - DATE | DESCRIPTION | AMOUNT table
   - DEPOSIT AND ADDITIONS (second, for electronic)
   - DAILY ENDING BALANCE section
   ========================================================== */
function buildHDFC(bank,d,acc,data,dates){
  const credits=data.rows.filter(r=>r.credit>0);
  const debits=data.rows.filter(r=>r.debit>0);
  let crRows="", drRows="", balRows="";
  credits.forEach(t=>{ crRows+=`<tr><td class="ch-date">${t.dmy}</td><td class="ch-desc">${t.desc}</td><td class="ch-amt">${fp(t.credit)}</td></tr>`; });
  debits.forEach(t=>{  drRows+=`<tr><td class="ch-date">${t.dmy}</td><td class="ch-desc">${t.desc} &nbsp;<span class="ch-sub">CCD ID: ${t.ref}</span></td><td class="ch-amt">${fp(t.debit)}</td></tr>`; });
  const balSample=[0, Math.floor(data.rows.length/3), Math.floor(data.rows.length*2/3), data.rows.length-1];
  balSample.forEach(i=>{ if(data.rows[i]) balRows+=`<tr><td class="ch-date">${data.rows[i].dmy}</td><td class="ch-amt">${fp(data.rows[i].bal)}</td></tr>`; });
  return `<div class="stmt ch-stmt">
    <div class="ch-top">
      <div class="ch-topleft">
        <div class="ch-bank-name">HDFC Bank</div>
        <div class="ch-bank-sub">JPMorgan Chase N.A. style &nbsp;|&nbsp; ${bank.address}</div>
        <div class="ch-cust-block">
          <div>${d.name}</div>
          <div>${d.address}</div>
        </div>
      </div>
      <div class="ch-topright">
        <div class="ch-period">${dates.from} through ${dates.to}</div>
        <div class="ch-acct">Account Number: &nbsp;<span class="ch-mono">${acc}</span></div>
        <table class="ch-svc-box">
          <tr><td colspan="2" class="ch-svc-title">CUSTOMER SERVICE INFORMATION</td></tr>
          <tr><td class="ch-sk">Web site:</td><td class="ch-sv">hdfcbank.com</td></tr>
          <tr><td class="ch-sk">Service Center:</td><td class="ch-sv">${bank.phone}</td></tr>
          <tr><td class="ch-sk">Hearing Impaired:</td><td class="ch-sv">1800-266-4332</td></tr>
          <tr><td class="ch-sk">International Calls:</td><td class="ch-sv">+91-22-6160-6161</td></tr>
          <tr><td class="ch-sk">IFSC Code:</td><td class="ch-sv ch-mono">${bank.ifsc}</td></tr>
          <tr><td class="ch-sk">Branch:</td><td class="ch-sv">${d.branch}</td></tr>
        </table>
      </div>
    </div>
    <table class="ch-check-sum">
      <thead>
        <tr class="ch-sum-head"><th colspan="3">CHECKING SUMMARY &nbsp;<span class="ch-acct-type">${d.accountType}</span></th></tr>
        <tr><th></th><th class="ch-amt">INSTANCES</th><th class="ch-amt">AMOUNT</th></tr>
      </thead>
      <tbody>
        <tr><td>Beginning Balance</td><td class="ch-amt"></td><td class="ch-amt">${fp(data.open)}</td></tr>
        <tr><td>Deposits and Additions</td><td class="ch-amt">${credits.length}</td><td class="ch-amt">${fp(data.tcr)}</td></tr>
        <tr><td>Electronic Withdrawals</td><td class="ch-amt">${debits.length}</td><td class="ch-amt">${fp(data.tdr)}</td></tr>
        <tr class="ch-end-bal"><td><strong>Ending Balance</strong></td><td class="ch-amt"><strong>${data.rows.length}</strong></td><td class="ch-amt ch-bold">${fp(data.close)}</td></tr>
      </tbody>
    </table>
    <div class="ch-waive-note">Your monthly service fee was waived because you maintained an average checking balance of Rs. ${fp((data.open+data.close)/2)} or a minimum checking balance of Rs. 5,000.00 or more during the statement period.</div>
    <div class="ch-section-bar">DEPOSIT AND ADDITIONS</div>
    <table class="ch-sec-table">
      <thead><tr><th class="ch-date">DATE</th><th>DESCRIPTION</th><th class="ch-amt">AMOUNT</th></tr></thead>
      <tbody>${crRows}<tr class="ch-total"><td colspan="2"><strong>Total Deposits and Additions</strong></td><td class="ch-amt ch-bold">${fp(data.tcr)}</td></tr></tbody>
    </table>
    <div class="ch-section-bar">ELECTRONIC WITHDRAWALS</div>
    <table class="ch-sec-table">
      <thead><tr><th class="ch-date">DATE</th><th>DESCRIPTIONS</th><th class="ch-amt">AMOUNT</th></tr></thead>
      <tbody>${drRows}<tr class="ch-total"><td colspan="2"><strong>Total Electronic Withdrawals</strong></td><td class="ch-amt ch-bold">${fp(data.tdr)}</td></tr></tbody>
    </table>
    <div class="ch-section-bar">DAILY ENDING BALANCE</div>
    <table class="ch-sec-table">
      <thead><tr><th class="ch-date">DATE</th><th class="ch-amt">AMOUNT</th></tr></thead>
      <tbody>${balRows}</tbody>
    </table>
    <div class="ch-footer">HDFC Bank Limited &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ⑧ ICICI → ICICI BANK ORIGINAL FORMAT
   - Header: ICICI logo left, tagline, right: "iMobile | NetBanking"
   - Orange stripe bar
   - Two-column: Customer details | Account details
   - Period bar
   - Full transaction table
   - Closing balance box
   ========================================================== */
function buildICICI(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="ic-date">${t.date}</td>
      <td class="ic-desc">${t.desc}</td>
      <td class="ic-ref">${t.ref}</td>
      <td class="ic-amt ic-cr">${t.credit?fp(t.credit):""}</td>
      <td class="ic-amt ic-dr">${t.debit?fp(t.debit):""}</td>
      <td class="ic-amt ic-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  return `<div class="stmt ic-stmt">
    <div class="ic-header">
      <div class="ic-logo-area">
        <div class="ic-bank-name">ICICI Bank</div>
        <div class="ic-tagline">${bank.tagline}</div>
        <div class="ic-address">${bank.address}</div>
      </div>
      <div class="ic-header-right">
        <div class="ic-digital">iMobile &nbsp;|&nbsp; NetBanking &nbsp;|&nbsp; ${bank.phone}</div>
        <div class="ic-stmt-label">Account Statement</div>
        <div class="ic-period-label">${dates.from} to ${dates.to}</div>
      </div>
    </div>
    <div class="ic-stripe"></div>
    <div class="ic-two-col">
      <div class="ic-panel">
        <div class="ic-panel-title">CUSTOMER DETAILS</div>
        <table class="ic-kv">
          <tr><td class="ick">Name</td><td class="icv">${d.name}</td></tr>
          <tr><td class="ick">Date of Birth</td><td class="icv">${d.dob}</td></tr>
          <tr><td class="ick">Mobile</td><td class="icv">${d.mobile}</td></tr>
          <tr><td class="ick">Email</td><td class="icv">${d.email}</td></tr>
          <tr><td class="ick">Address</td><td class="icv">${d.address}</td></tr>
        </table>
      </div>
      <div class="ic-panel">
        <div class="ic-panel-title">ACCOUNT DETAILS</div>
        <table class="ic-kv">
          <tr><td class="ick">Account Number</td><td class="icv ic-mono">${acc}</td></tr>
          <tr><td class="ick">Account Type</td><td class="icv">${d.accountType}</td></tr>
          <tr><td class="ick">IFSC Code</td><td class="icv ic-mono">${bank.ifsc}</td></tr>
          <tr><td class="ick">Branch</td><td class="icv">${d.branch}</td></tr>
          <tr><td class="ick">Nominee</td><td class="icv">Registered</td></tr>
        </table>
      </div>
    </div>
    <div class="ic-period-bar">
      Statement Period: <strong>${dates.from} to ${dates.to}</strong>
      &nbsp;&nbsp;|&nbsp;&nbsp; Opening Balance: <strong>${fmt(data.open)}</strong>
      &nbsp;&nbsp;|&nbsp;&nbsp; Generated: ${dates.today}
    </div>
    <table class="ic-txn-table">
      <thead><tr>
        <th class="ic-date">Date</th><th>Description</th><th class="ic-ref">Reference No.</th>
        <th class="ic-amt">Credit (Rs.)</th><th class="ic-amt">Debit (Rs.)</th><th class="ic-amt">Balance (Rs.)</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="ic-closing-box">
      <span>Closing Balance as on ${dates.to}</span>
      <strong>${fmt(data.close)}</strong>
    </div>
    <div class="ic-footer">ICICI Bank Limited &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ⑨ AXIS → BICKSLOW BANK EXACT FORMAT
   - Top: "Your Account Statement" heading left
   - Issue Date, Period, Account number stacked (small)
   - Customer name + address
   - Top-right: Bank logo + Branch Name box (bordered table)
   - "Account Activity" blue section header
   - Table: Date | Payment Type | Detail | Paid In | Paid Out | Balance
   - First row: "Balance Brought Forward" with opening balance
   - Note line at bottom
   ========================================================== */
function buildAxis(bank,d,acc,data,dates){
  const pmts=["Fast Payment","BACS","NEFT","IMPS","NACH","DD","EBP","UPI"];
  let rows="";
  data.rows.forEach(t=>{
    const pt=pmts[Math.floor(Math.random()*pmts.length)];
    rows+=`<tr>
      <td class="bk-date">${t.dmy}</td>
      <td class="bk-type">${pt}</td>
      <td class="bk-desc">${t.desc}</td>
      <td class="bk-amt bk-cr">${t.credit?fp(t.credit):""}</td>
      <td class="bk-amt bk-dr">${t.debit?fp(t.debit):""}</td>
      <td class="bk-amt bk-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  return `<div class="stmt bk-stmt">
    <div class="bk-top">
      <div class="bk-topleft">
        <div class="bk-stmt-heading">Your Account Statement</div>
        <div class="bk-meta-line">Issue Date: &nbsp;${dates.today}</div>
        <div class="bk-meta-line">Period: &nbsp;${dates.fromS} to ${dates.toS}</div>
        <div class="bk-meta-line bk-mono">${acc}</div>
        <div class="bk-cust-block">
          <div class="bk-cust-name">${d.name}</div>
          <div class="bk-cust-addr">${d.address}</div>
          <div class="bk-cust-addr">${d.mobile}</div>
        </div>
      </div>
      <div class="bk-topright">
        <div class="bk-bank-logo">Axis<span>BANK</span></div>
        <div class="bk-bank-tag">${bank.tagline}</div>
        <table class="bk-branch-box">
          <tr><td colspan="2" class="bk-bb-title">&lt;Branch Name&gt;</td></tr>
          <tr><td class="bk-bk">Address</td><td class="bk-bv">${d.branch}</td></tr>
          <tr><td class="bk-bk">City</td><td class="bk-bv">Mumbai</td></tr>
          <tr><td class="bk-bk">IFSC</td><td class="bk-bv bk-mono">${bank.ifsc}</td></tr>
          <tr><td class="bk-bk">Email</td><td class="bk-bv">${d.email}</td></tr>
          <tr><td class="bk-bk">Website</td><td class="bk-bv">axisbank.com</td></tr>
        </table>
      </div>
    </div>
    <div class="bk-activity-head">Account Activity</div>
    <table class="bk-txn-table">
      <thead><tr>
        <th class="bk-date">Date</th><th>Payment Type</th><th>Detail</th>
        <th class="bk-amt">Paid In</th><th class="bk-amt">Paid Out</th><th class="bk-amt">Balance</th>
      </tr></thead>
      <tbody>
        <tr class="bk-bfwd">
          <td></td><td></td><td class="bk-bfwd-label">Balance Brought Forward</td>
          <td></td><td></td><td class="bk-amt bk-bold">${fp(data.open)}</td>
        </tr>
        ${rows}
      </tbody>
    </table>
    <div class="bk-note">Note: All transactions are in Indian Rupees (Rs.). Contact ${bank.phone} for any disputes within 30 days.</div>
    <div class="bk-footer">Axis Bank Limited &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; ${bank.address} &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ==========================================================
   ⑩ CENTRAL BANK → SUNTRUST EXACT FORMAT
   - Top-left: Bank logo (sun rays SVG-style) + bank name
   - Customer name + address (left)
   - Top-right: bordered info box: Customer Number, Branch Name, Statement Date, Payment Due Date, Credit Limit, Total Amount Due
   - "SUMMARY" section (orange header)
   - Table: Card Type | Previous Balance | Payment/Credits/Rebates | Purchases and Advances | Installment Due | Finance Charges | Late Payment | Amount Due
   - Additional balance rows below summary
   - "TRANSACTION" section (orange header)
   - Date | Description | Amount table with orange header
   ========================================================== */
function buildCBI(bank,d,acc,data,dates){
  let rows="";
  data.rows.forEach(t=>{
    rows+=`<tr>
      <td class="st-date">${t.dmy}</td>
      <td class="st-desc">${t.desc}</td>
      <td class="st-amt st-cr">${t.credit?fp(t.credit):""}</td>
      <td class="st-amt st-dr">${t.debit?fp(t.debit):""}</td>
      <td class="st-amt st-bold">${fp(t.bal)}</td>
    </tr>`;
  });
  const custNum="CBI-"+Math.floor(Math.random()*90000000+10000000);
  return `<div class="stmt st-stmt">
    <div class="st-top">
      <div class="st-topleft">
        <div class="st-sun-logo">
          <div class="st-sun-rays">&#9728;</div>
          <div class="st-sun-text">
            <div class="st-bank-name">Central Bank <span>of India</span></div>
            <div class="st-bank-sub">Established 1911</div>
          </div>
        </div>
        <div class="st-cust-block">
          <div class="st-cust-name">${d.name}</div>
          <div class="st-cust-addr">${d.address}</div>
        </div>
      </div>
      <div class="st-topright">
        <div class="st-stmt-of">Statement of Account</div>
        <table class="st-info-box">
          <tr><td class="st-ik">Customer Number:</td><td class="st-iv">${custNum}</td></tr>
          <tr><td class="st-ik">Account Number:</td><td class="st-iv st-mono">${acc}</td></tr>
          <tr><td class="st-ik">Branch Name:</td><td class="st-iv">${d.branch}</td></tr>
          <tr><td class="st-ik">Statement Date:</td><td class="st-iv">${dates.today}</td></tr>
          <tr><td class="st-ik">Payment Due Date:</td><td class="st-iv">${dates.to}</td></tr>
          <tr><td class="st-ik">Account Type:</td><td class="st-iv">${d.accountType}</td></tr>
          <tr><td class="st-ik">IFSC Code:</td><td class="st-iv st-mono">${bank.ifsc}</td></tr>
          <tr><td class="st-ik">Total Amount Due:</td><td class="st-iv st-bold">0.00</td></tr>
        </table>
      </div>
    </div>
    <!-- SUMMARY SECTION -->
    <div class="st-section-head">SUMMARY</div>
    <table class="st-sum-table">
      <thead>
        <tr>
          <th>Account Type</th><th class="st-amt">Previous Balance</th>
          <th class="st-amt">Total Credits</th><th class="st-amt">Total Debits</th>
          <th class="st-amt">Finance Charges</th><th class="st-amt">Late Payment</th><th class="st-amt">Amount Due</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${d.accountType}</td>
          <td class="st-amt">${fp(data.open)}</td>
          <td class="st-amt st-cr">${fp(data.tcr)}</td>
          <td class="st-amt st-dr">${fp(data.tdr)}</td>
          <td class="st-amt">0.00</td>
          <td class="st-amt">0.00</td>
          <td class="st-amt st-bold">${fp(data.close)}</td>
        </tr>
      </tbody>
    </table>
    <table class="st-bal-detail">
      <tr><td>Past Due Amount</td><td class="st-amt">0.00</td></tr>
      <tr><td>Unbilled Installment Amount</td><td class="st-amt">0.00</td></tr>
      <tr><td>Unbilled Loan Amount</td><td class="st-amt">0.00</td></tr>
      <tr class="st-outstanding"><td>Total Outstanding Balance</td><td class="st-amt st-bold">${fp(data.close)}</td></tr>
    </table>
    <!-- TRANSACTION SECTION -->
    <div class="st-section-head">TRANSACTION</div>
    <table class="st-txn-table">
      <thead><tr>
        <th class="st-date">Date</th><th>Description</th>
        <th class="st-amt">Credit (Rs.)</th><th class="st-amt">Debit (Rs.)</th><th class="st-amt">Balance (Rs.)</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="st-note">Note: This is a computer generated statement. For queries contact ${bank.phone} or visit ${bank.address}</div>
    <div class="st-footer">Central Bank of India &nbsp;|&nbsp; CIN: ${bank.cin} &nbsp;|&nbsp; www.centralbankofindia.co.in &nbsp;|&nbsp; ${bank.phone}</div>
  </div>`;
}

/* ===============================
   GENERATE ALL STATEMENTS
   =============================== */
function generateForms(){
  const output=document.getElementById("output");
  const tabsBar=document.getElementById("tabs-bar");
  const stored=localStorage.getItem("formData");
  if(!stored){
    output.innerHTML="<div style='padding:40px;text-align:center;color:#888'>No data found. <a href='index.html'>Fill the form first.</a></div>";
    return;
  }
  const d=JSON.parse(stored);
  const dates=stmtDates();
  document.getElementById("user-greeting").textContent="10 statements generated for "+d.name+" · "+d.accountType;
  const builders=[buildSBI,buildCanara,buildUnion,buildIndian,buildPNB,buildBOB,buildHDFC,buildICICI,buildAxis,buildCBI];
  let html="",tabs="";
  banks.forEach((bank,i)=>{
    const acc=genAcc();
    const data=generateTransactions();
    const id="stmt-"+bank.theme;
    tabs+=`<button class="tab-btn${i===0?" active":""}" onclick="switchTab('${id}',this)">${bank.shortName}</button>`;
    html+=`<div class="stmt-card${i===0?" active":""}" id="${id}">
      <div class="stmt-toolbar">
        <span class="stmt-bank-name">${bank.name}</span>
        <button class="dl-btn" onclick="downloadPDF('${id}','${bank.name}')">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v7M6.5 8l-2-2M6.5 8l2-2M1 11h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Download PDF
        </button>
      </div>
      <div class="stmt-body">${builders[i](bank,d,acc,data,dates)}</div>
    </div>`;
  });
  tabsBar.innerHTML=tabs;
  output.innerHTML=html;
}

function switchTab(id,btn){
  document.querySelectorAll(".stmt-card").forEach(el=>el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el=>el.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  btn.classList.add("active");
}
function pdfOpts(fn){ return {margin:[6,6,6,6],filename:fn,image:{type:"jpeg",quality:0.98},html2canvas:{scale:2,useCORS:true,letterRendering:true},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"}}; }
function downloadPDF(id,name){
  const el=document.querySelector("#"+id+" .stmt-body");
  const btn=document.querySelector("#"+id+" .dl-btn");
  btn.textContent="Generating…"; btn.disabled=true;
  html2pdf().set(pdfOpts(name.replace(/\s+/g,"_")+"_Statement.pdf")).from(el).save()
    .then(()=>{ btn.innerHTML=`<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v7M6.5 8l-2-2M6.5 8l2-2M1 11h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Download PDF`; btn.disabled=false; });
}
async function downloadAllPDFs(){
  const btn=document.querySelector(".nav-btn-primary");
  btn.textContent="Generating…"; btn.disabled=true;
  for(const bank of banks){
    const el=document.querySelector("#stmt-"+bank.theme+" .stmt-body");
    if(!el) continue;
    await html2pdf().set(pdfOpts(bank.name.replace(/\s+/g,"_")+"_Statement.pdf")).from(el).save();
    await new Promise(r=>setTimeout(r,700));
  }
  btn.innerHTML=`<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v8M7 9l-2.5-2.5M7 9l2.5-2.5M1 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg> Download All PDFs`;
  btn.disabled=false;
}