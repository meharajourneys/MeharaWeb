const menuBtn=document.querySelector('[data-menu]');
const menu=document.querySelector('[data-mobile-menu]');
if(menuBtn&&menu){menuBtn.addEventListener('click',()=>{menu.classList.toggle('hidden');menuBtn.setAttribute('aria-expanded',String(!menu.classList.contains('hidden')));});}
const observer=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());

const whatsappLink=document.createElement('a');
whatsappLink.className='whatsapp-float';
whatsappLink.href='https://wa.me/61494802026';
whatsappLink.target='_blank';
whatsappLink.rel='noopener noreferrer';
whatsappLink.setAttribute('aria-label','Chat with Mehara Journeys on WhatsApp at +61 494 802 026');
whatsappLink.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3A12.8 12.8 0 0 0 5.1 22.45L3.3 29l6.7-1.76A12.9 12.9 0 1 0 16.04 3Zm0 23.6c-1.92 0-3.8-.52-5.43-1.5l-.39-.23-3.97 1.04 1.06-3.87-.25-.4a10.53 10.53 0 1 1 8.98 4.96Zm5.78-7.9c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.31-.16-1.33-.49-2.54-1.57a9.5 9.5 0 0 1-1.76-2.19c-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.56.16-.18.21-.31.32-.52.1-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.55.08-.84.4-.29.31-1.1 1.08-1.1 2.63s1.13 3.05 1.29 3.26c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.75.24 1.44.21 1.98.13.6-.09 1.87-.77 2.13-1.5.26-.74.26-1.37.18-1.5-.08-.13-.29-.21-.61-.37Z"/></svg>';
document.body.appendChild(whatsappLink);

const transportModal=document.querySelector('[data-transport-modal]');
const transportOpen=document.querySelector('[data-transport-open]');
if(transportModal&&transportOpen){
  const closeTransport=()=>{transportModal.classList.add('hidden');document.body.classList.remove('activity-modal-open');transportOpen.focus();};
  transportOpen.addEventListener('click',()=>{transportModal.classList.remove('hidden');document.body.classList.add('activity-modal-open');transportModal.querySelector('[data-transport-close]').focus();});
  transportModal.querySelectorAll('[data-transport-close]').forEach(button=>button.addEventListener('click',closeTransport));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!transportModal.classList.contains('hidden'))closeTransport();});
}

const transportServices=[...document.querySelectorAll('[data-transport-service]')];
const transportGroups=[...document.querySelectorAll('[data-transport-fields]')];
if(transportServices.length&&transportGroups.length){
  const updateTransportFields=()=>transportGroups.forEach(group=>{
    const active=document.querySelector(`[data-transport-service="${group.dataset.transportFields}"]`)?.checked===true;
    group.classList.toggle('hidden',!active);
    group.querySelectorAll('input,select,textarea').forEach(field=>field.disabled=!active);
  });
  transportServices.forEach(service=>service.addEventListener('change',updateTransportFields));
  const transportOnlyForm=document.querySelector('input[name="form_type"][value="transport_only"]')?.form;
  if(transportOnlyForm){
    transportOnlyForm.addEventListener('submit',event=>{
      const selected=[...transportOnlyForm.querySelectorAll('input[name="transport_services[]"]')].some(service=>service.checked);
      if(!selected){event.preventDefault();transportServices[0].setCustomValidity('Please select at least one transport service.');transportServices[0].reportValidity();}
    });
    transportOnlyForm.querySelectorAll('input[name="transport_services[]"]').forEach(service=>service.addEventListener('change',()=>transportServices[0].setCustomValidity('')));
  }
  if(new URLSearchParams(location.search).has('transport'))document.getElementById('transport-services')?.classList.add('transport-highlight');
}

const activityModal=document.querySelector('[data-activity-modal]');
const activityOpen=document.querySelector('[data-activity-open]');
const activitySummary=document.querySelector('[data-activity-summary]');
if(activityModal&&activityOpen&&activitySummary){
  const checkboxes=[...activityModal.querySelectorAll('input[type="checkbox"]')];
  const closeModal=()=>{activityModal.classList.add('hidden');document.body.classList.remove('activity-modal-open');activityOpen.focus();};
  const openModal=()=>{activityModal.classList.remove('hidden');document.body.classList.add('activity-modal-open');activityModal.querySelector('[data-activity-close]').focus();};
  const updateSummary=()=>{
    const selected=checkboxes.filter(input=>input.checked).map(input=>input.value);
    activitySummary.textContent=selected.length?selected.join(' · '):'No activities selected';
    activitySummary.classList.toggle('has-selection',selected.length>0);
    activityOpen.firstChild.textContent=selected.length?'Edit activities ':'Select activities ';
  };
  activityOpen.addEventListener('click',openModal);
  activityModal.querySelectorAll('[data-activity-close]').forEach(button=>button.addEventListener('click',closeModal));
  activityModal.querySelector('[data-activity-done]').addEventListener('click',closeModal);
  checkboxes.forEach(input=>input.addEventListener('change',updateSummary));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!activityModal.classList.contains('hidden'))closeModal();});
}

const flightChoices=[...document.querySelectorAll('input[name="flight_arrangement"]')];
const flightGroups=[...document.querySelectorAll('[data-flight-fields]')];
if(flightChoices.length&&flightGroups.length){
  const flexibilityField=document.querySelector('[data-flexibility-field]');
  const flexibilityChoices=[...document.querySelectorAll('input[name="dates_flexible"]')];
  const bookedFlightChoices=[...document.querySelectorAll('input[name="flight_details_timing"]')];
  const bookedFlightFields=document.querySelector('[data-booked-flight-fields]');
  const updateFlexibility=()=>{
    const isFlexible=document.querySelector('input[name="dates_flexible"]:checked')?.value==='Yes';
    flexibilityField.classList.toggle('hidden',!isFlexible);
    flexibilityField.querySelectorAll('input,select,textarea').forEach(field=>field.disabled=!isFlexible);
  };
  const updateBookedFlightFields=()=>{
    const provideNow=document.querySelector('input[name="flight_details_timing"]:checked')?.value==='now';
    bookedFlightFields.classList.toggle('hidden',!provideNow);
    bookedFlightFields.querySelectorAll('input,select,textarea').forEach(field=>field.disabled=!provideNow);
  };
  const updateFlightFields=()=>{
    const selected=document.querySelector('input[name="flight_arrangement"]:checked')?.value;
    flightGroups.forEach(group=>{
      const active=group.dataset.flightFields===selected;
      group.classList.toggle('hidden',!active);
      group.querySelectorAll('input,select,textarea').forEach(field=>{
        field.disabled=!active;
        field.required=active&&field.hasAttribute('data-conditional-required');
      });
    });
    if(selected!=='organise'){
      flexibilityChoices.forEach(field=>field.checked=false);
    }
    if(selected!=='booked'){
      bookedFlightChoices.forEach(field=>field.checked=false);
    }
    updateFlexibility();
    updateBookedFlightFields();
  };
  flightChoices.forEach(choice=>choice.addEventListener('change',updateFlightFields));
  flexibilityChoices.forEach(choice=>choice.addEventListener('change',updateFlexibility));
  bookedFlightChoices.forEach(choice=>choice.addEventListener('change',updateBookedFlightFields));
}
