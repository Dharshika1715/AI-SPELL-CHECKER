const editor =
document.getElementById("editor");

const suggestions =
document.getElementById("suggestions");

const wordCount =
document.getElementById("wordCount");

const errorCount =
document.getElementById("errorCount");

const grammarCount =
document.getElementById("grammarCount");

const readTime =
document.getElementById("readTime");

const voiceBtn =
document.getElementById("voiceBtn");

const pdfBtn =
document.getElementById("pdfBtn");

const fileInput =
document.getElementById("fileInput");

const themeBtn =
document.getElementById("themeBtn");


// =====================================
// GRAMMAR RULES
// =====================================

const grammarRules = {

  "he go":"he goes",
  "she go":"she goes",
  "i has":"i have",
  "they is":"they are",
  "i is":"i am",
  "you is":"you are",
  "we is":"we are"

};


// =====================================
// LIVE ANALYSIS
// =====================================

editor.addEventListener(
"input",
analyzeText
);


// =====================================
// ANALYZE TEXT
// =====================================

function analyzeText(){

  const text =
  editor.innerText.trim();

  if(text === ""){

    suggestions.innerHTML = "";

    wordCount.innerText = 0;
    errorCount.innerText = 0;
    grammarCount.innerText = 0;
    readTime.innerText = "0 min";

    return;

  }

  const words =
  text.split(/\s+/);

  let spellingErrors = 0;
  let grammarErrors = 0;

  suggestions.innerHTML = "";


  // =================================
  // SPELL CHECK
  // =================================

  words.forEach(word=>{

    const clean =
    word.toLowerCase();

    // IGNORE SINGLE LETTER WORDS
    if(clean.length <= 1){

      return;

    }

    // WORD NOT FOUND
    if(
      !trie.search(clean)
    ){

      spellingErrors++;

      const suggestion =
      getSuggestion(clean);

      suggestions.innerHTML +=

      `
      <div class="card">

        ❌ Wrong Word:
        <b>${word}</b>

        <br><br>

        ✅ Suggestion:
        <button
        onclick="replaceWord('${word}','${suggestion}')">

          ${suggestion}

        </button>

      </div>
      `;

    }

  });


  // =================================
  // GRAMMAR CHECK
  // =================================

  for(let wrong in grammarRules){

    if(
      text.toLowerCase()
      .includes(wrong)
    ){

      grammarErrors++;

      suggestions.innerHTML +=

      `
      <div class="card">

        ⚠ Grammar Mistake

        <br><br>

        ❌ ${wrong}

        <br><br>

        ✅ ${grammarRules[wrong]}

      </div>
      `;

    }

  }


  // =================================
  // UPDATE COUNTS
  // =================================

  wordCount.innerText =
  words.length;

  errorCount.innerText =
  spellingErrors;

  grammarCount.innerText =
  grammarErrors;

  readTime.innerText =

  Math.max(
    1,
    Math.ceil(words.length / 200)
  ) + " min";

}


// =====================================
// REPLACE WORD
// =====================================

function replaceWord(oldWord,newWord){

  let text =
  editor.innerText;

  const regex =
  new RegExp(
    "\\b"+oldWord+"\\b",
    "g"
  );

  text =
  text.replace(
    regex,
    newWord
  );

  editor.innerText =
  text;

  analyzeText();

}


// =====================================
// SMART SUGGESTION
// =====================================

function getSuggestion(word){

  // EXACT MATCH
  if(
    dictionary.includes(word)
  ){

    return word;

  }

  let bestMatch = word;

  let bestDistance = Infinity;

  dictionary.forEach(dictWord=>{

    // SMALL WORD SPECIAL CHECK
    if(word.length <= 2){

      const sortedWord =
      word.split("")
      .sort()
      .join("");

      const sortedDict =
      dictWord.split("")
      .sort()
      .join("");

      // SAME LETTERS
      if(
        sortedWord === sortedDict
      ){

        bestMatch =
        dictWord;

        bestDistance = 0;

        return;

      }

    }

    // FIRST LETTER MUST MATCH
    if(
      word[0] !== dictWord[0]
    ){

      return;

    }

    // LENGTH FILTER
    if(

      Math.abs(
      word.length -
      dictWord.length
      ) > 2

    ){

      return;

    }

    // EDIT DISTANCE
    let distance =
    levenshteinDistance(
      word,
      dictWord
    );

    // BEST MATCH
    if(distance < bestDistance){

      bestDistance =
      distance;

      bestMatch =
      dictWord;

    }

  });

  // TOO DIFFERENT
  if(bestDistance > 2){

    return word;

  }

  return bestMatch;

}


// =====================================
// LEVENSHTEIN DISTANCE
// =====================================

function levenshteinDistance(a,b){

  const matrix = [];

  for(let i=0;i<=b.length;i++){

    matrix[i] = [i];

  }

  for(let j=0;j<=a.length;j++){

    matrix[0][j] = j;

  }

  for(let i=1;i<=b.length;i++){

    for(let j=1;j<=a.length;j++){

      if(
        b.charAt(i-1) ===
        a.charAt(j-1)
      ){

        matrix[i][j] =
        matrix[i-1][j-1];

      }

      else{

        matrix[i][j] =
        Math.min(

          matrix[i-1][j-1] + 1,
          matrix[i][j-1] + 1,
          matrix[i-1][j] + 1

        );

      }

    }

  }

  return matrix[b.length][a.length];

}


// =====================================
// THEME TOGGLE
// =====================================

themeBtn.onclick = ()=>{

  document.body.classList.toggle(
    "light-mode"
  );

};


// =====================================
// VOICE INPUT
// =====================================

voiceBtn.onclick = ()=>{

  if(
    'webkitSpeechRecognition'
    in window
  ){

    const recognition =
    new webkitSpeechRecognition();

    recognition.lang =
    "en-US";

    recognition.start();

    recognition.onresult =
    (e)=>{

      editor.innerText +=
      " " +
      e.results[0][0].transcript;

      analyzeText();

    };

  }

};


// =====================================
// PDF EXPORT
// =====================================

pdfBtn.onclick = ()=>{

  const { jsPDF } =
  window.jspdf;

  const doc =
  new jsPDF();

  doc.text(
    editor.innerText,
    10,
    10
  );

  doc.save(
    "AI_Report.pdf"
  );

};


// =====================================
// FILE UPLOAD
// =====================================

fileInput.addEventListener(
"change",
(e)=>{

  const file =
  e.target.files[0];

  const reader =
  new FileReader();

  reader.onload =
  function(){

    editor.innerText =
    reader.result;

    analyzeText();

  };

  reader.readAsText(file);

});