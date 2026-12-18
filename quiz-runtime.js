(function(){
  "use strict";
  if(typeof quizzes==="undefined"||!window.Bailey)return;
  document.addEventListener("DOMContentLoaded",async()=>{
    const app=window.Bailey, slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
    const questions=quizzes[slug], main=document.querySelector("main");if(!questions||!main)return;
    await app.ready;
    const section=document.createElement("section");section.className="quiz";section.id="mastery-check";section.tabIndex=-1;
    section.setAttribute("aria-labelledby","quiz-title");
    section.innerHTML='<div class="quiz-header"><div><div class="eyebrow">Lesson mastery check</div><h2 id="quiz-title">Put your knowledge to work</h2><p class="quiz-rules">Six challenging questions. Answer every question correctly to master the lesson. You can retry and read the explanation at any time.</p></div><div class="quiz-count" aria-live="polite"></div></div><div class="quiz-progress" aria-hidden="true"><span></span></div><div class="quiz-body"></div>';
    main.append(section);
    const count=section.querySelector(".quiz-count"),bar=section.querySelector(".quiz-progress span"),body=section.querySelector(".quiz-body");
    let state=app.get(slug),replay=false;
    const fresh=()=>({position:0,attempts:0,firstTry:0,misses:0,completedAt:null});
    function progress(){count.textContent=state.position+" / "+questions.length+" mastered";bar.style.width=(state.position/questions.length*100)+"%";}
    function result(){
      progress();body.innerHTML='<div class="quiz-pass"><div class="eyebrow">Lesson mastered</div><strong>6 / 6</strong><h3>Well done!</h3><p></p><button class="quiz-restart" type="button">Practise again</button></div>';
      body.querySelector("p").textContent=state.firstTry+" of 6 questions were correct on the first try."+(replay?" This practice round does not change your saved result.":" Your progress has been saved.");
      body.querySelector("button").addEventListener("click",()=>{replay=true;state=fresh();render(true);});
    }
    function render(focus){
      progress();if(state.position>=questions.length){result();return;}
      const [question,options,answer,hint,explanation]=questions[state.position];
      body.replaceChildren();
      const title=document.createElement("p");title.className="quiz-question";title.tabIndex=-1;title.textContent=(state.position+1)+". "+question;body.append(title);
      const opts=document.createElement("div");opts.className="quiz-options";opts.setAttribute("role","group");opts.setAttribute("aria-label","Question answers");body.append(opts);
      const feedback=document.createElement("div");feedback.className="quiz-feedback";feedback.hidden=true;feedback.setAttribute("aria-live","polite");body.append(feedback);
      const actions=document.createElement("div");actions.className="quiz-actions";body.append(actions);
      const choices=options.map((text,index)=>({text,index}));
      for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
      const buttons=choices.map((choice,i)=>{
        const b=document.createElement("button");b.type="button";b.className="quiz-option";b.textContent=String.fromCharCode(65+i)+". "+choice.text;
        b.addEventListener("click",()=>{
          state.attempts++;feedback.hidden=false;feedback.replaceChildren();actions.replaceChildren();
          const heading=document.createElement("strong");heading.className="quiz-feedback-title";
          const reason=document.createElement("p");feedback.append(heading,reason);
          const action=document.createElement("button");action.type="button";
          if(choice.index===answer){
            if(state.misses===0)state.firstTry++;
            state.position++;state.misses=0;if(state.position===questions.length)state.completedAt=new Date().toISOString();
            if(!replay)app.save(slug,state);
            feedback.className="quiz-feedback correct";heading.textContent="Well done!";reason.textContent=explanation;
            buttons.forEach(x=>x.disabled=true);action.textContent=state.position===questions.length?"See result":"Well done";
            action.addEventListener("click",()=>render(true));
          }else{
            state.misses++;if(!replay)app.save(slug,state);
            feedback.className="quiz-feedback wrong";heading.textContent="Wrong, try again.";
            reason.textContent=(state.misses===1?"Hint: "+hint+" ":"")+explanation;
            action.textContent="I am dumb";action.setAttribute("aria-label","Try this question again");
            action.addEventListener("click",()=>{feedback.hidden=true;actions.replaceChildren();buttons[0].focus();});
          }
          actions.append(action);action.focus();
        });opts.append(b);return b;
      });
      if(focus)title.focus();
    }
    if(state.position>=questions.length)result();else render(false);
  });
})();

