const form=document.querySelector('#enquiryForm');
if(form){
const group=document.createElement('label'),select=document.createElement('select');
group.className='choose'; group.textContent='I’m interested in';group.append(select);
const radios=[...form.querySelectorAll('input[name="intent"]')];
select.add(new Option('Choose a topic',''));
['Weekly classes','Hosting a workshop','Booking a performance','A festival','Choreography','Private lessons','Something else'].forEach((label,i)=>select.add(new Option(label,radios[i].value)));
const sync=()=>{const active=location.hash==='#hello';select.required=active;radios[0].required=!active;select.value=radios.find(x=>x.checked)?.value||''};
select.onchange=()=>{let r=radios.find(x=>x.value===select.value);if(r)r.click();else{for(const x of radios)x.checked=false}};
form.prepend(group);form.onchange=sync;addEventListener('hashchange',sync);sync();
}
