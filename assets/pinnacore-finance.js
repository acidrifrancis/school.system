/* PINNACORE Finance workflows: fee setup, collections, budgets, expenses, cashbook, reporting */
(function(){
'use strict';
const financeTabs=[
 {id:'finance',label:'Overview',icon:'▦'},
 {id:'feeStructures',label:'Fee structures',icon:'▤'},
 {id:'finance',label:'Collections',icon:'＄',collection:true},
 {id:'budgets',label:'Budgets',icon:'▥'},
 {id:'expenses',label:'Expenses',icon:'↘'},
 {id:'cashbook',label:'Cash at hand',icon:'▣'},
 {id:'financeReports',label:'Financial reports',icon:'▤'}
];
if(!schemas.cashbook){
 schemas.cashbook={title:'Cashbook & Cash at Hand',desc:'Track every cash receipt and payment, with a running balance.',singular:'Cashbook entry',fields:[['date','Transaction date','date'],['reference','Reference / receipt','text'],['type','Transaction type','select',['Cash received','Cash paid out','Opening balance']],['category','Category','select',['School fees','Other income','Supplies','Utilities','Transport','Repairs','Salaries','Other']],['description','Description','text'],['amount','Amount (UGX)','number'],['paymentMethod','Payment method','select',['Cash','Mobile Money','Bank','Other']],['authorisedBy','Authorised by','text']],cols:[['date','Date'],['reference','Reference'],['type','Type'],['category','Category'],['description','Description'],['amount','Amount (UGX)'],['paymentMethod','Method'],['authorisedBy','Authorised by']]};
}
if(!schemas.financeReports)schemas.financeReports={title:'Financial Reports',desc:'Review collections, outstanding fees, expenses, budgets and cash position.',singular:'Financial report',fields:[],cols:[]};
['cashbook'].forEach(k=>{if(!data[k]){try{data[k]=JSON.parse(localStorage.getItem('pinnacore_'+k))||[]}catch(e){data[k]=[]}}});
['finance','invoices','expenses','budgets','feeStructures','cashbook'].forEach(k=>{if(!Array.isArray(data[k]))data[k]=[]});
if(!modules.some(m=>m.id==='cashbook'))modules.push({id:'cashbook',name:'Cash at Hand',icon:'▣',group:'FINANCE'});
if(!modules.some(m=>m.id==='financeReports'))modules.push({id:'financeReports',name:'Financial Reports',icon:'▤',group:'FINANCE'});
function esc(v){return escapeHtml(v==null?'':String(v))}
function money(v){return 'UGX '+fmt(Math.round(Number(v)||0))}
function sum(rows,field){return (Array.isArray(rows)?rows:[]).reduce((n,r)=>n+(Number(r&&r[field])||0),0)}
function totalPaid(){return sum((data.finance||[]).filter(r=>r.status==='Paid'||r.status==='Partial'),'amount')+sum(data.invoices,'paid')}
function totalExpenses(){return sum((data.expenses||[]).filter(r=>r.status==='Paid'||r.status==='Approved'),'amount')}
function cashBalance(){const rows=Array.isArray(data.cashbook)?data.cashbook:[];const opening=sum(rows.filter(r=>r.type==='Opening balance'),'amount');const received=sum(rows.filter(r=>r.type==='Cash received'),'amount');const paid=sum(rows.filter(r=>r.type==='Cash paid out'),'amount');return opening+received-paid}
function subnav(){return '<div class="finance-subnav">'+financeTabs.map(t=>'<button class="finance-tab '+((t.id===current&&(!t.collection||current==='finance')||t.collection&&current==='finance'&&financeMode==='collections')?'active':'')+'" onclick="openFinanceTab(\''+(t.collection?'collections':t.id)+'\')"><span>'+t.icon+'</span>'+t.label+'</button>').join('')+'</div>'}
window.openFinanceTab=function(tab){if(tab==='overview')tab='finance';if(tab==='collections'){current='finance';financeMode='collections'}else{current=tab;financeMode=''}navRender();render()};
window.financeMode='';
function pageHead(title,desc,actions){return '<div class="pagehead"><div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></div><div class="actions">'+(actions||'')+'</div></div>'}
function card(label,value,hint,icon,cls){return '<article class="stat '+(cls||'statblue')+'"><div><div class="label">'+esc(label)+'</div><div class="value">'+value+'</div><div class="hint">'+esc(hint)+'</div></div><div class="staticon">'+icon+'</div></article>'}
function panel(title,body){return '<section class="panel finance-panel"><div class="panelhead"><div><h3>'+esc(title)+'</h3></div></div>'+body+'</section>'}
function quick(label,desc,tab,icon){return '<button class="finance-quick" onclick="openFinanceTab(\''+tab+'\')"><span>'+icon+'</span><b>'+esc(label)+'</b><small>'+esc(desc)+'</small><em>Open →</em></button>'}
function overview(){
 const collected=sum((data.finance||[]).filter(x=>x.status==='Paid'||x.status==='Partial'),'amount')+sum(data.invoices,'paid');
 const outstanding=sum(data.invoices,'balance');
 const expenses=totalExpenses(),budget=sum(data.budgets,'allocated'),spent=sum(data.budgets,'spent');
 const balance=cashBalance();
 const recent=(data.finance||[]).slice(0,5);
 let h=pageHead('Fees & Finance','Manage school fees, collections, expenditure, budgets and cash position.','<button class="btn" onclick="exportAll()">↓ Backup data</button>');
 h+='<div class="notice">FINANCE DEMO MODE · Figures are calculated from records stored in this browser. No live bank, mobile-money or payment gateway is connected.</div>';
 h+='<div class="grid stats">'+card('Total collections',money(collected),'Recorded payments','＄','statgreen')+card('Outstanding fees',money(outstanding),'Unpaid invoice balances','▤','statorange')+card('Approved / paid expenses',money(expenses),'Recorded expenditure','↘','statpurple')+card('Cash at hand',money(balance),'Cashbook running balance','▣','statblue')+'</div>';
 h+='<div class="finance-quickgrid">'+quick('Fee structures','Configure charges by class and term','feeStructures','▤')+quick('Fee collections','Record payments and receipts','collections','＄')+quick('Budgets','Allocate and monitor spending','budgets','▥')+quick('Expenses','Capture and approve expenditure','expenses','↘')+quick('Cash at hand','Cashbook and running balance','cashbook','▣')+quick('Financial reports','Collections, balances and expenditure','financeReports','▧')+'</div>';
 const budgetPct=budget?Math.min(100,spent/budget*100):0;
 h+=panel('Budget overview','<div class="finance-metric"><b>'+money(spent)+'</b><span>spent of '+money(budget)+' allocated</span></div><div class="progress"><span style="width:'+budgetPct+'%"></span></div><p class="sub">'+Math.round(budgetPct)+'% of total allocated budget used.</p>');
 h+=panel('Recent fee collections',recent.length?'<div class="tablewrap"><table><thead><tr><th>Receipt</th><th>Student</th><th>Date</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead><tbody>'+recent.map(r=>'<tr><td>'+esc(r.receipt||'—')+'</td><td>'+esc(r.student||'—')+'</td><td>'+esc(r.date||'—')+'</td><td>'+esc(r.method||'—')+'</td><td>'+money(r.amount)+'</td><td>'+pill(r.status||'Paid')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No fee collections recorded yet.</div>');
 document.getElementById('content').innerHTML=h;
}
window.renderFinanceOverview=overview;
function collections(){
 const invoices=Array.isArray(data.invoices)?data.invoices:[],paid=sum(invoices,'paid'),due=sum(invoices,'balance'),receipts=Array.isArray(data.finance)?data.finance:[];
 return pageHead('Fee Collections','Record student payments, issue receipt references and update student account balances.','<button class="btn" onclick="exportCSV(\'finance\')">↓ Export collections</button><button class="btn primary" onclick="openModal()">＋ Record payment</button>')+
 '<div class="grid stats">'+card('Payments recorded',receipts.length,'Collection transactions','＄','statblue')+card('Total paid',money(paid+sum(receipts.filter(x=>x.status==='Paid'||x.status==='Partial'),'amount')),'Invoice and receipt records','✓','statgreen')+card('Invoice balances',money(due),'Outstanding from invoices','▤','statorange')+'</div>'+
 '<div class="notice">When a payment includes an invoice number, the invoice paid amount and balance are updated automatically. Use the invoice register to create student charges first.</div>'+
 '<div class="finance-actionrow"><button class="btn" onclick="openFinanceTab(\'feeStructures\')">Manage fee structures</button><button class="btn" onclick="go(\'invoices\')">Student invoices & balances</button><button class="btn" onclick="openFinanceTab(\'cashbook\')">View cashbook</button></div>'+
 panel('Collection register',window.financeTable('finance'));
}
window.financeTable=function(key){
 const rows=data[key]||[],sc=schemas[key];if(!sc)return '';
 return '<div class="tablewrap"><table><thead><tr>'+sc.cols.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'<th>Actions</th></tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+sc.cols.map(c=>'<td>'+(['amount','total','paid','balance','allocated','spent'].includes(c[0])?money(r[c[0]]):c[0]==='status'?pill(r[c[0]]):esc(r[c[0]]||'—'))+'</td>').join('')+'<td><button class="iconbtn" onclick="editRecord(\''+key+'\','+r.id+')">Edit</button> <button class="iconbtn" onclick="deleteRecord(\''+key+'\','+r.id+')">Delete</button></td></tr>').join(''):'<tr><td colspan="'+(sc.cols.length+1)+'"><div class="empty">No records yet.</div></td></tr>')+'</tbody></table></div>';
};
function reports(){
 const financeRows=Array.isArray(data.finance)?data.finance:[],invoiceRows=Array.isArray(data.invoices)?data.invoices:[],budgetRows=Array.isArray(data.budgets)?data.budgets:[];const collected=sum(financeRows.filter(x=>x.status==='Paid'||x.status==='Partial'),'amount')+sum(invoiceRows,'paid'),invoiced=sum(invoiceRows,'total'),outstanding=sum(invoiceRows,'balance'),expenses=totalExpenses(),budget=sum(budgetRows,'allocated'),spent=sum(budgetRows,'spent'),cash=cashBalance();
 const byMethod={};financeRows.forEach(r=>{const k=r.method||'Other';byMethod[k]=(byMethod[k]||0)+Number(r.amount||0)});
 const rows=[['Total invoiced',money(invoiced)],['Total collected',money(collected)],['Outstanding fees',money(outstanding)],['Approved / paid expenses',money(expenses)],['Budget allocated',money(budget)],['Budget spent',money(spent)],['Cash at hand',money(cash)]];
 return pageHead('Financial Reports','A consolidated view of school income, outstanding balances, expenditure and cash.','<button class="btn primary" onclick="printFinanceReport()">Print report</button> <button class="btn" onclick="exportFinanceReport()">↓ Export CSV</button>')+
 '<div class="grid stats">'+card('Income collected',money(collected),'Fee collection and invoices','＄','statgreen')+card('Outstanding fees',money(outstanding),'Student balances','▤','statorange')+card('Expenditure',money(expenses),'Approved and paid expenses','↘','statpurple')+card('Cash position',money(cash),'Cashbook balance','▣','statblue')+'</div>'+
 panel('Financial position','<div class="tablewrap"><table><thead><tr><th>Measure</th><th>Amount</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td><b>'+r[1]+'</b></td></tr>').join('')+'</tbody></table></div>')+
 panel('Collections by payment method','<div class="tablewrap"><table><thead><tr><th>Payment method</th><th>Recorded amount</th></tr></thead><tbody>'+Object.keys(byMethod).map(k=>'<tr><td>'+esc(k)+'</td><td>'+money(byMethod[k])+'</td></tr>').join('')+'</tbody></table></div>');
}
window.exportFinanceReport=function(){const rows=[['Measure','Amount (UGX)'],['Collections',sum(data.finance,'amount')+sum(data.invoices,'paid')],['Outstanding fees',sum(data.invoices,'balance')],['Expenses',totalExpenses()],['Budget allocated',sum(data.budgets,'allocated')],['Budget spent',sum(data.budgets,'spent')],['Cash at hand',cashBalance()]];download(rows.map(r=>r.join(',')).join('\r\n'),'pinnacore-financial-summary.csv','text/csv')};
window.printFinanceReport=function(){const w=window.open('','_blank');if(!w){showToast('Allow pop-ups to print the report');return}w.document.write('<html><head><title>PINNACORE Financial Report</title><style>body{font:14px Arial;padding:32px;color:#18283e}h1{color:#15345b}table{border-collapse:collapse;width:100%;margin-top:20px}td,th{border:1px solid #ccd5df;padding:10px;text-align:left}</style></head><body><h1>PINNACORE · Financial Report</h1><p>Generated '+new Date().toLocaleString()+'</p><table><tr><th>Measure</th><th>Amount</th></tr>'+[['Total invoiced',sum(data.invoices,'total')],['Total collected',sum(data.finance,'amount')+sum(data.invoices,'paid')],['Outstanding fees',sum(data.invoices,'balance')],['Expenses',totalExpenses()],['Budget allocated',sum(data.budgets,'allocated')],['Budget spent',sum(data.budgets,'spent')],['Cash at hand',cashBalance()]].map(r=>'<tr><td>'+r[0]+'</td><td>UGX '+fmt(r[1])+'</td></tr>').join('')+'</table></body></html>');w.document.close();w.print()};
function cashbook(){
 const rows=Array.isArray(data.cashbook)?data.cashbook:[],inflow=sum(rows.filter(x=>x.type==='Cash received'),'amount'),outflow=sum(rows.filter(x=>x.type==='Cash paid out'),'amount'),opening=sum(rows.filter(x=>x.type==='Opening balance'),'amount');
 return pageHead('Cash at Hand','Cashbook for monitoring opening cash, money received, payments and closing balance.','<button class="btn" onclick="exportCSV(\'cashbook\')">↓ Export cashbook</button><button class="btn primary" onclick="openModal()">＋ Add cash entry</button>')+
 '<div class="grid stats">'+card('Cash at hand',money(opening+inflow-outflow),'Opening + receipts − payments','▣','statblue')+card('Cash received',money(inflow),'Cashbook inflows','↗','statgreen')+card('Cash paid out',money(outflow),'Cashbook outflows','↘','statorange')+card('Opening balance',money(opening),'Opening cash entries','＄','statpurple')+'</div>'+
 '<div class="notice">Record cash transactions here. This is a demonstration cashbook and does not reconcile directly with a bank or mobile-money provider.</div>'+
 panel('Cashbook register',window.financeTable('cashbook'));
}
const baseRender=window.render;
window.render=function(){
 if(current==='finance'){if(financeMode==='collections')document.getElementById('content').innerHTML=subnav()+collections();else document.getElementById('content').innerHTML=subnav()+overview();return}
 if(current==='cashbook'){document.getElementById('content').innerHTML=subnav()+cashbook();return}
 if(current==='financeReports'){document.getElementById('content').innerHTML=subnav()+reports();return}
 baseRender();
};
const baseTable=window.renderTable;
window.renderTable=function(key){
 baseTable(key);
 if(['feeStructures','budgets','expenses','invoices'].includes(key)){
  const c=document.getElementById('content');if(c)c.innerHTML=subnav()+c.innerHTML;
 }
};
const form=document.getElementById('recordForm');
form.addEventListener('submit',function(){
 const key=current, submitted=Object.fromEntries(new FormData(form).entries());
 if(key==='finance'){
  setTimeout(()=>{
   const receipt=String(submitted.receipt||'').trim();
   const r=(data.finance||[]).find(x=>String(x.receipt||'')===receipt);
   if(!r||r.invoicePosted)return;
   if(r.invoiceNo){const inv=(data.invoices||[]).find(x=>String(x.invoiceNo)===String(r.invoiceNo));if(inv){inv.paid=Number(inv.paid||0)+Number(r.amount||0);inv.balance=Math.max(0,Number(inv.total||0)-Number(inv.paid||0));inv.status=inv.balance===0?'Paid':(inv.paid>0?'Partial':'Unpaid');saveData('invoices')}}
   if(r.method==='Cash'&&!data.cashbook.some(x=>String(x.reference)===receipt)){data.cashbook.unshift({id:Date.now()+1,date:r.date,reference:receipt||'Receipt',type:'Cash received',category:'School fees',description:'Fee payment — '+(r.student||''),amount:Number(r.amount||0),paymentMethod:'Cash',authorisedBy:r.receivedBy||''});saveData('cashbook')}
   r.invoicePosted=true;saveData('finance');
  },0);
 }
 if(key==='expenses'){
  setTimeout(()=>{const ref=String(submitted.reference||'').trim(),r=(data.expenses||[]).find(x=>String(x.reference||'')===ref);if(r&&r.status==='Paid'&&r.paymentMethod==='Cash'&&!data.cashbook.some(x=>String(x.reference)===ref)){data.cashbook.unshift({id:Date.now()+2,date:r.date,reference:ref||'Expense',type:'Cash paid out',category:r.category||'Other',description:r.description||'Expense',amount:Number(r.amount||0),paymentMethod:'Cash',authorisedBy:r.approvedBy||''});saveData('cashbook')}},0);
 }
});
const oldGo=window.go;
window.go=function(id){if(id!=='finance')financeMode='';oldGo(id)};
const financeSchemas={
 finance:{title:'Fee collections',desc:'Capture school fee payments and receipt details.',singular:'Fee payment',fields:[['receipt','Receipt number','text'],['invoiceNo','Invoice number (optional)','text'],['student','Student name','text'],['admissionNo','Admission number','text'],['className','Class','text'],['date','Payment date','date'],['amount','Amount received (UGX)','number'],['method','Payment method','select',['Cash','Mobile Money','Bank','Card','Other']],['reference','Payment reference','text'],['receivedBy','Received by','text'],['status','Status','select',['Paid','Partial','Pending']]],cols:[['receipt','Receipt'],['invoiceNo','Invoice'],['student','Student'],['admissionNo','Admission No.'],['className','Class'],['date','Date'],['amount','Amount (UGX)'],['method','Method'],['status','Status']]},
 expenses:{title:'Expenses',desc:'Record school expenditure, approvals and payment status.',singular:'Expense',fields:[['date','Expense date','date'],['reference','Voucher / reference','text'],['category','Expense category','select',['Utilities','Salaries','Food','Transport','Repairs','Learning materials','Medical','Other']],['description','Description','text'],['supplier','Supplier / payee','text'],['amount','Amount (UGX)','number'],['paymentMethod','Payment method','select',['Cash','Mobile Money','Bank','Other']],['requestedBy','Requested by','text'],['approvedBy','Approved by','text'],['status','Status','select',['Pending','Approved','Paid']]],cols:[['date','Date'],['reference','Reference'],['category','Category'],['description','Description'],['supplier','Supplier'],['amount','Amount (UGX)'],['paymentMethod','Method'],['approvedBy','Approved by'],['status','Status']]}
};
Object.keys(financeSchemas).forEach(k=>{schemas[k]=financeSchemas[k]});
window.render();
})();