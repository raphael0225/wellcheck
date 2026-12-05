import { useState, useEffect, useMemo } from "react";

// ── FONT INJECTION ────────────────────────────────────────────────────────────
// @import doesn't work in dynamically injected style tags, must use a <link> element
if (!document.head.querySelector('[data-bodysmart-link]')) {
  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href = "https://fonts.googleapis.com/css2?family=Fredoka+One&display=swap";
  fontLink.setAttribute("data-bodysmart-link", "true");
  document.head.appendChild(fontLink);
}

const fontStyle = document.createElement("style");
fontStyle.textContent = `
  * { box-sizing: border-box; }

  body, #root {
    font-family: 'Fredoka One', cursive, sans-serif !important;
  }

  .bs-app * {
    font-family: 'Fredoka One', cursive, sans-serif !important;
  }

  .btn { cursor: pointer; transition: transform 0.15s, box-shadow 0.15s; }
  .btn:hover { transform: translateY(-2px); }
  .btn:active { transform: scale(0.97); }

  .opt:hover { transform: translateX(4px); box-shadow: 0 6px 20px rgba(0,0,0,0.12); }

  @keyframes pop-in {
    0% { opacity: 0; transform: scale(0.88) translateY(12px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  .pop { animation: pop-in 0.35s cubic-bezier(0.34,1.56,0.64,1) both; }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  .float { animation: float 3s ease-in-out infinite; }

  @keyframes wiggle {
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(-8deg); }
    75% { transform: rotate(8deg); }
  }
  .wiggle { animation: wiggle 0.6s ease-in-out; }

  @keyframes bounce {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-14px) scale(1.08); }
  }
  .bounce { animation: bounce 0.7s ease-in-out infinite; }

  @keyframes sparkle {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.7; transform: scale(1.15); }
  }
  .sparkle { animation: sparkle 1.5s ease-in-out infinite; }

  .topic-card {
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .topic-card:hover {
    transform: translateY(-4px) scale(1.02);
  }

  .bs-lang {
    font-family: 'Fredoka One', cursive, sans-serif;
    font-size: 16px; color: #1B5EA6; background: #FFFFFF;
    border: 2px solid #F7C234; border-radius: 14px;
    padding: 6px 12px; cursor: pointer; min-height: 40px;
  }
  .bs-lang:focus { outline: 3px solid #F7C234; outline-offset: 2px; }
  .bs-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }

`;
if (!document.head.querySelector('[data-bodysmart-font]')) {
  fontStyle.setAttribute('data-bodysmart-font', 'true');
  document.head.appendChild(fontStyle);
}

// ── BRAND COLORS ──────────────────────────────────────────────────────────────
const C = {
  red:    "#E63329",
  yellow: "#F7C234",
  blue:   "#1B5EA6",
  orange: "#F58220",
  white:  "#FFFFFF",
  bg:     "#FFF8E7",
};

// ── SHUFFLE HELPER ────────────────────────────────────────────────────────────
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Picks n random positions so the same fact/question can be shown in any language
const pickIdx = (len, n) => shuffle([...Array(len).keys()]).slice(0, n);

// ── TOPICS ────────────────────────────────────────────────────────────────────
const TOPICS = [
  { id:"body", emoji:"🫀", label:"My Body", color:C.red, bg:"#FDE8E7",
    desc:"Learn about your amazing body!",
    source:"National Institutes of Health (NIH) · KidsHealth.org · Cleveland Clinic",
    sourceUrl:"https://kidshealth.org",
    facts:[
      {emoji:"❤️",title:"Your Heart",text:"Your heart is a muscle that pumps blood all around your body. It goes thump-thump all day and all night!",fun:"Put your hand on your chest, feel that? That's your heart saying hi! 👋"},
      {emoji:"🫁",title:"Your Lungs",text:"You have two lungs inside your chest. When you breathe in, they puff up big like balloons!",fun:"Take the biggest breath you can, your lungs are amazing balloon muscles! 💨"},
      {emoji:"🧠",title:"Your Brain",text:"Your brain lives inside your head and tells your whole body what to do. It's like the boss of you!",fun:"Your brain never goes to sleep, it makes your dreams at night! 🌙"},
      {emoji:"🦷",title:"Your Teeth",text:"Your first teeth are called baby teeth. When you get bigger, stronger grown-up teeth come in!",fun:"Count your teeth with your tongue, most kindergarteners have 20! 😁"},
      {emoji:"🦴",title:"Your Bones",text:"Bones hold your body up like a frame. Without bones you would be as wiggly as jello!",fun:"Babies have more bones than grown-ups, some bones squish together as you grow! 🦴"},
      {emoji:"💪",title:"Your Muscles",text:"Muscles help you run, jump, hug, and smile! They are all over your body under your skin.",fun:"Smiling uses muscles in your face. Give a big smile right now! 😄"},
      {emoji:"👁️",title:"Your Eyes",text:"Your eyes let you see all the beautiful colors and shapes in the world around you!",fun:"Your eyes can see millions of different colors, even colors that don't have names! 🌈"},
      {emoji:"👂",title:"Your Ears",text:"Your ears catch sounds so you can hear music, voices, and silly noises!",fun:"Your ears still hear sounds even when you are fast asleep! 🎵"},
      {emoji:"👃",title:"Your Nose",text:"Your nose lets you smell yummy food, flowers, and even warn you if something is yucky!",fun:"You can smell cookies baking from really far away! 🍪"},
      {emoji:"👅",title:"Your Tongue",text:"Your tongue helps you taste sweet, salty, sour, and yummy food! It also helps you talk.",fun:"Tiny taste buds all over your tongue send taste messages to your brain! 😋"},
      {emoji:"🩸",title:"Your Blood",text:"Blood travels through your body and brings food and air to every part of you. It also fights germs!",fun:"Your blood carries air from your lungs to your whole body! 🩸"},
      {emoji:"🖐️",title:"Your Hands",text:"Your hands can hold, squeeze, draw, clap, wave, and do so many amazing things every day!",fun:"Your fingernails grow a little bit every single month! 💅"},
      {emoji:"🦶",title:"Your Feet",text:"Your feet carry you everywhere you go, running, jumping, dancing, and tiptoeing!",fun:"You will walk a LOT of miles in your lifetime, like going around the whole Earth! 🌍"},
      {emoji:"🧬",title:"Your Skin",text:"Your skin covers your whole body and keeps all your insides safe and protected!",fun:"When you get a scrape, your skin can fix itself! 🌟"},
      {emoji:"🫃",title:"Your Tummy",text:"Your tummy (stomach) breaks down food into tiny pieces so your body can use it for energy!",fun:"Your tummy makes a growling sound when it is empty and hungry! 🐛"},
    ],
    quiz:[
      {q:"What goes thump-thump inside your chest?",options:["🧠 Your brain","❤️ Your heart","🦷 A tooth","🦴 A bone"],answer:1},
      {q:"What do you use to breathe?",options:["🦷 Teeth","🦴 Bones","🫁 Lungs","👅 Tongue"],answer:2},
      {q:"What is the boss of your whole body?",options:["Your tummy","Your feet","Your hands","🧠 Your brain"],answer:3},
      {q:"What holds your body up like a frame?",options:["🩸 Blood","🦴 Bones","👁️ Eyes","💪 Muscles"],answer:1},
      {q:"What helps you taste yummy food?",options:["👂 Ears","👃 Nose","👁️ Eyes","👅 Tongue"],answer:3},
      {q:"What covers and protects your whole body?",options:["Your hair","Your skin","Your nails","Your shoes"],answer:1},
      {q:"What do muscles help you do?",options:["Sleep all day","Run and jump","Taste food","See colors"],answer:1},
      {q:"What makes a growling sound when you are hungry?",options:["Your heart","Your brain","Your tummy","Your lungs"],answer:2},
      {q:"What do your eyes help you do?",options:["Hear sounds","Smell flowers","See colors","Taste cookies"],answer:2},
      {q:"What carries food and air to all parts of your body?",options:["🦴 Bones","💪 Muscles","🩸 Blood","🦷 Teeth"],answer:2},
    ]
  },
  { id:"food", emoji:"🥦", label:"Healthy Eating", color:C.orange, bg:"#FEF0E0",
    desc:"Food gives you energy to play and grow!",
    source:"USDA MyPlate · Academy of Nutrition & Dietetics · WHO Nutrition",
    sourceUrl:"https://www.myplate.gov",
    facts:[
      {emoji:"🥦",title:"Eat Your Veggies!",text:"Vegetables like broccoli and carrots have special powers that help your body grow big and strong!",fun:"Carrots help keep your eyes healthy! 🥕👀"},
      {emoji:"🍎",title:"Fruits Are Yummy!",text:"Fruits like apples, bananas, and strawberries give your body energy to run and play all day!",fun:"Bananas come in their own wrapper, so they make an easy snack! 🍌😊"},
      {emoji:"💧",title:"Drink Water!",text:"Water helps every single part of your body work the right way. Drink it all day long!",fun:"More than half your body is made of water, you are mostly water! 💧"},
      {emoji:"🥛",title:"Milk Makes Bones Strong!",text:"Milk, cheese, and yogurt help make your bones and teeth very strong!",fun:"Milk helps your bones grow big and strong! 💪"},
      {emoji:"🥚",title:"Eggs and Beans!",text:"Eggs, beans, and chicken help your muscles grow. They are like tiny builders for your body!",fun:"Every bite of egg or bean helps build your muscles! 🏋️"},
      {emoji:"🍞",title:"Bread Gives Energy!",text:"Bread, rice, and pasta give your body the fuel it needs to run, jump, and play all day!",fun:"Brown bread and brown rice give you energy that lasts a long time! 🔥"},
      {emoji:"🌈",title:"Eat the Rainbow!",text:"Different colored fruits and veggies give your body different things it needs. Try every color!",fun:"The more colors on your plate, the more good stuff your body gets! 🎨"},
      {emoji:"🍳",title:"Breakfast Is Super Important!",text:"Eating breakfast is like putting gas in a car, your body and brain need fuel to start the day!",fun:"Kids who eat breakfast feel happier and learn better at school! 📚"},
      {emoji:"🍬",title:"Not Too Much Sugar!",text:"Candy and cookies taste great but too much sugar can hurt your teeth and make you feel tired.",fun:"Sugar is a fun treat, but only a little bit at a time! 😬"},
      {emoji:"🫐",title:"Berries Are Special!",text:"Blueberries, strawberries, and raspberries are tiny little superfoods that protect your body!",fun:"Blueberries are sometimes called brain berries because they help you think! 🔵"},
      {emoji:"🥕",title:"Crunchy Foods Are Fun!",text:"Crunchy veggies and fruits like apples and carrots even help clean your teeth while you munch!",fun:"Apples are like nature's toothbrush! 🪥"},
      {emoji:"🐟",title:"Fish Is Brain Food!",text:"Fish like salmon and tuna have special stuff inside that helps your brain grow nice and healthy!",fun:"Salmon is pink because of the food it eats, just like flamingos! 🐠"},
      {emoji:"🍊",title:"Oranges Help You Heal!",text:"Oranges and lemons have vitamin C inside them. Vitamin C helps cuts heal and keeps you healthy!",fun:"Vitamin C also helps you not get sick as much! 🌟"},
      {emoji:"🫘",title:"Beans Are Tiny Superheroes!",text:"Beans are amazing! They help you grow strong and keep your tummy happy.",fun:"Beans were one of the very first foods people ever grew on farms, thousands of years ago! 🌱"},
      {emoji:"🍽️",title:"Eat Slowly!",text:"Eating slowly gives your tummy time to tell your brain when you are full. No rush!",fun:"It takes about 20 minutes for your tummy to tell your brain it is full! ⏰"},
    ],
    quiz:[
      {q:"What food helps keep your eyes healthy?",options:["🍕 Pizza","🍰 Cake","🥕 Carrot","🍟 Fries"],answer:2},
      {q:"What makes your bones super strong?",options:["🍬 Candy","🥤 Soda","🥛 Milk","🍟 Chips"],answer:2},
      {q:"What should you drink most every day?",options:["🧃 Juice","🥤 Soda","🍵 Tea","💧 Water"],answer:3},
      {q:"Which meal gives your brain fuel to start the day?",options:["No meal needed","🍽️ Breakfast","Lunch","Dinner"],answer:1},
      {q:"What color foods are the best for your body?",options:["Only white","Only brown","Many colors! 🌈","Only yellow"],answer:2},
      {q:"What do eggs and beans help you build?",options:["Taller hair","💪 Strong muscles","Better eyesight","Bigger ears"],answer:1},
      {q:"Which snack is a tiny superfood for your brain?",options:["🍩 Donut","🍟 Fries","🫐 Blueberries","🍭 Lollipop"],answer:2},
      {q:"Why should you eat slowly?",options:["To look fancy","So your tummy can tell your brain you are full","To make food taste bad","To fall asleep faster"],answer:1},
      {q:"What does bread and pasta give your body?",options:["Stronger bones","Better hearing","Energy to play","Taller height"],answer:2},
      {q:"What happens when you eat too much sugar?",options:["You get superpowers","Your teeth can hurt and you feel tired","You grow taller","You run faster"],answer:1},
    ]
  },
  { id:"hygiene", emoji:"🧼", label:"Staying Clean", color:C.blue, bg:"#E7EFF9",
    desc:"Washing up keeps germs away!",
    source:"CDC Hygiene Guidelines · WHO Handwashing Guidelines · ADA",
    sourceUrl:"https://www.cdc.gov/hygiene",
    facts:[
      {emoji:"🙌",title:"Wash Your Hands!",text:"Washing your hands with soap keeps tiny germs from making you sick. Scrub scrub scrub!",fun:"Sing Happy Birthday TWICE while washing, that is just the right amount of time! 🎵🎂"},
      {emoji:"🪥",title:"Brush Your Teeth!",text:"Brush your teeth in the morning and at night to get rid of the tiny sugar bugs that cause cavities!",fun:"Sugar bugs try to eat your teeth, but your toothbrush scares them away! 🦷"},
      {emoji:"🛁",title:"Bath Time Is Important!",text:"Taking a bath or shower washes away all the dirt and germs you picked up during the day!",fun:"Your skin covers your whole body, so keep it clean and happy! 🛡️"},
      {emoji:"🤧",title:"Sneeze into Your Elbow!",text:"When you sneeze or cough, put your elbow in front of your face, like a superhero cape!",fun:"One sneeze can spray tiny germs really far! 💨"},
      {emoji:"🚿",title:"Wash Your Hair!",text:"Washing your hair gets rid of dirt and oils that collect on your head when you play outside!",fun:"Your hair grows a little bit every single week! 💇"},
      {emoji:"🦶",title:"Don't Forget Your Feet!",text:"Feet can get super smelly! Wash them with soap in the bath so they stay fresh and happy.",fun:"Feet sweat a lot. That is why socks get smelly! 😅"},
      {emoji:"✂️",title:"Keep Nails Short and Clean!",text:"Keeping your fingernails short means germs can't hide under them and get into your mouth!",fun:"Fingernails grow a tiny bit every month, just enough to need trimming! ✋"},
      {emoji:"👕",title:"Wear Clean Clothes!",text:"Clean clothes every day keep you smelling fresh and feeling good! Dirty clothes can spread germs.",fun:"Putting on fresh clothes is like a fresh start for the whole day! 🧺"},
      {emoji:"🧻",title:"Use a Tissue!",text:"When your nose is runny, use a tissue and throw it away. Don't use your hand or sleeve!",fun:"One sneeze can spread a LOT of tiny germ drops into the air! 💦"},
      {emoji:"🫧",title:"Soap is Super!",text:"Soap has a special power, it breaks apart germs and washes them right down the drain!",fun:"Soap was invented thousands and thousands of years ago by very clever people! 🧙"},
      {emoji:"🛏️",title:"Keep Your Space Tidy!",text:"Picking up your room means less dust and dirt, which means fewer things to make you sneeze!",fun:"A tidy room helps you sleep better and feel calmer! 🌙"},
      {emoji:"💤",title:"Sleep Helps Fight Germs!",text:"When you sleep, your body works super hard to fight germs and help you heal. Rest is medicine!",fun:"Kids who sleep enough get sick way less often! 😴"},
      {emoji:"🧼",title:"Germs Are Invisible!",text:"You can't see germs but they are everywhere! Washing your hands is your best superpower against them.",fun:"Phones and tablets get lots of germs on them. Wash your hands often! 📱"},
      {emoji:"☀️",title:"Fresh Air Is Great!",text:"Going outside for fresh air and opening windows helps keep the air in your home clean and healthy!",fun:"Sunlight actually helps kill some germs outside! ☀️"},
      {emoji:"🪥",title:"Brush for Two Minutes!",text:"Brushing for two whole minutes makes sure you clean all of your teeth, front, back, and sides!",fun:"You can play a song while you brush to make sure you go long enough! 🎶"},
    ],
    quiz:[
      {q:"How long should you wash your hands?",options:["Super fast 🏃","One second","Sing Happy Birthday TWICE","All day long"],answer:2},
      {q:"How many times a day do you brush your teeth?",options:["Never 🙈","One time","Two times ✌️","Ten times"],answer:2},
      {q:"Where should you sneeze?",options:["On your friend","Into the air","In your hands","Into your elbow 💪"],answer:3},
      {q:"What does soap do to germs?",options:["Makes them bigger","Makes them angry","Breaks them apart and washes them away","Turns them into pets"],answer:2},
      {q:"Why do we take baths?",options:["Just for fun","To wash away dirt and germs","To get our clothes wet","To cool down only"],answer:1},
      {q:"What should you use when your nose is runny?",options:["Your sleeve","Your hand","A tissue 🧻","Your shirt"],answer:2},
      {q:"Why should you wear clean clothes?",options:["To look fancy only","To keep germs away and smell fresh","Clothes don't matter","To make laundry"],answer:1},
      {q:"What helps your body fight germs while you sleep?",options:["Nothing happens","Your body works extra hard fighting germs","You shrink","Germs get bigger"],answer:1},
      {q:"Why should you keep your nails short?",options:["Long nails are safer","Short nails look prettier","Germs can't hide under short nails","Nails grow slower when short"],answer:2},
      {q:"What is your best superpower against invisible germs?",options:["Running fast","Hiding","🙌 Washing your hands","Eating candy"],answer:2},
    ]
  },
  { id:"feelings", emoji:"💛", label:"My Feelings", color:"#E8A200", bg:"#FEFAE0",
    desc:"All feelings are okay, let's talk about them!",
    source:"American Psychological Association · CDC Children's Mental Health · NIMH",
    sourceUrl:"https://www.cdc.gov/childrensmentalhealth",
    facts:[
      {emoji:"😊",title:"Happy!",text:"Happy is the warm, sunny feeling you get when something good happens, like getting a hug or playing with a friend!",fun:"Smiling actually makes your brain feel even MORE happy! Try it right now 😊"},
      {emoji:"😢",title:"Sad",text:"Everybody feels sad sometimes. When you feel sad, it helps to talk to a grown-up you love and trust.",fun:"Crying is actually healthy, tears help your body let out big feelings! 💧"},
      {emoji:"😡",title:"Angry",text:"Feeling angry is totally normal! When you feel mad, try taking 3 big deep breaths. It really works!",fun:"Big slow breaths send a calm-down message straight to your brain! 🧘"},
      {emoji:"😨",title:"Scared",text:"Everyone feels scared sometimes, even grown-ups! Talk to someone you trust and you won't feel alone.",fun:"Being brave means doing something even when you ARE scared, that's the real definition! 🦁"},
      {emoji:"😳",title:"Embarrassed",text:"Embarrassed is that hot, squirmy feeling when something silly happens and everyone looks. Everyone feels it, and it goes away fast!",fun:"Even the bravest adults get embarrassed. It's totally normal! 😅"},
      {emoji:"😤",title:"Frustrated",text:"Frustrated means something feels really hard. It's okay! Take a break, breathe, and try again.",fun:"Lots of great things get made after MANY tries. Keep trying! 💡"},
      {emoji:"🤩",title:"Excited!",text:"Excited is that bubbly, fizzy, can't-sit-still feeling before something really fun is about to happen!",fun:"Your heart actually beats a little faster when you feel excited! ⚡"},
      {emoji:"😎",title:"Proud!",text:"Pride is the wonderful feeling you get after working hard and doing something great. You earned it!",fun:"Feeling proud tells your brain to keep trying new things! 🌟"},
      {emoji:"🥰",title:"Loved",text:"Love makes you feel safe, warm, and cozy inside. You can feel love for family, friends, and pets.",fun:"A big hug can help you feel calm and happy! 🤗"},
      {emoji:"😟",title:"Worried",text:"Worry means you're thinking about something that might go wrong. Talking about worries makes them smaller!",fun:"Drawing your worry or telling someone about it can make it feel less scary! ✏️"},
      {emoji:"😌",title:"Calm",text:"Calm is that peaceful, quiet feeling when everything feels okay. It's a really nice feeling to practice!",fun:"Slow deep breaths can switch your brain into calm mode like magic! 🌊"},
      {emoji:"🌈",title:"Feelings Change!",text:"No feeling lasts forever. Even the hardest feelings, like clouds, always move away and change.",fun:"Every feeling you have passes and something new comes! ⏱️"},
      {emoji:"💪",title:"Talk About Feelings!",text:"Talking about your feelings is one of the bravest and smartest things you can ever do!",fun:"Sharing a feeling with a friend actually makes the feeling feel smaller! 🧠"},
      {emoji:"🎨",title:"Draw Your Feelings!",text:"If you can't find the words, draw a picture of how you feel! Art is a great way to share big emotions.",fun:"Doctors and teachers use drawing to help kids share their feelings all the time! 🖌️"},
      {emoji:"🫶",title:"You Are Loved!",text:"No matter what you are feeling today, there are people who love you very, very much.",fun:"Feeling loved makes your body and brain healthier, love is real medicine! ❤️"},
    ],
    quiz:[
      {q:"What should you do when you feel sad?",options:["Hide under your bed","Hurt someone","Talk to a grown-up you love","Scream forever"],answer:2},
      {q:"What helps calm your body when you feel angry?",options:["Break something","Take deep breaths 🧘","Eat lots of candy","Run away"],answer:1},
      {q:"Is it okay to feel scared?",options:["No, never","Only babies feel scared","Yes! Everyone does 🦁","Only at night"],answer:2},
      {q:"What is that bubbly can't-sit-still feeling called?",options:["Sad","Angry","Sleepy","😊 Excited"],answer:3},
      {q:"What is a great way to share feelings you can't find words for?",options:["Ignore them","Yell really loud","🎨 Draw a picture","Go to sleep"],answer:2},
      {q:"What does it mean to feel PROUD?",options:["You are hungry","You feel scared","You worked hard and did great 😎","You want to cry"],answer:2},
      {q:"What should you do when feelings feel TOO big?",options:["Keep them secret","Ask a grown-up for help 🫶","Pretend they're not there","Eat candy"],answer:1},
      {q:"How long do feelings last?",options:["Feelings never change","Feelings last exactly one week","Feelings always stay forever","Feelings change, like clouds 🌈"],answer:3},
      {q:"What does talking about your feelings do?",options:["Makes you weak","Makes feelings bigger","Is really brave and smart 💪","Is not allowed"],answer:2},
      {q:"What is that warm cozy feeling of being safe called?",options:["Angry","Worried","😨 Scared","🥰 Loved"],answer:3},
    ]
  },
  { id:"dental", emoji:"🦷", label:"Healthy Teeth", color:"#9B59B6", bg:"#F5EEF8",
    desc:"Keep your smile bright and healthy!",
    source:"American Dental Association (ADA) · CDC Oral Health · AAP",
    sourceUrl:"https://www.ada.org",
    facts:[
      {emoji:"🪥",title:"Brush Twice a Day!",text:"Brush your teeth every morning when you wake up and every night before bed. Two times a day!",fun:"Brushing for 2 minutes is as long as your favorite short song! 🎵"},
      {emoji:"🧵",title:"Floss is a Secret Weapon!",text:"Floss cleans between your teeth where your toothbrush can't reach. Germs love to hide in there!",fun:"Flossing is like giving your teeth a tiny hug in between! 🤗"},
      {emoji:"🍬",title:"Sugar Causes Cavities!",text:"Tiny germs in your mouth LOVE sugar. They eat it and then make holes in your teeth called cavities!",fun:"Sour candy is extra tough on your teeth! 😮"},
      {emoji:"🦷",title:"Visit the Dentist!",text:"Going to the dentist is like a check-up for your smile! They make sure your teeth are happy and healthy.",fun:"Dentists use a tiny mirror to peek at the back of your teeth! 🔍"},
      {emoji:"💧",title:"Water After Meals!",text:"Drinking water after you eat washes away sugar and bits of food so they can't hurt your teeth!",fun:"Water is the only drink that is 100% safe for your teeth! 💙"},
      {emoji:"🦴",title:"Teeth Are Super Hard!",text:"Your teeth are the hardest things in your whole body, even harder than your bones!",fun:"The shiny outside of your tooth is super hard! 💎"},
      {emoji:"😁",title:"Baby Teeth Matter!",text:"Your baby teeth hold the space open for your bigger grown-up teeth. They are very important!",fun:"Your grown-up teeth start coming in around age 6 and need to last your whole life! 🌱"},
      {emoji:"🥛",title:"Dairy Protects Teeth!",text:"Milk, cheese, and yogurt help make your teeth tough and strong!",fun:"Cheese is like a shield for your teeth! 🧀"},
      {emoji:"🍎",title:"Crunchy Snacks Clean Teeth!",text:"Crunchy foods like apples and carrots actually scrub the surface of your teeth while you eat them!",fun:"Apples are called nature's toothbrush! 🪥"},
      {emoji:"🌙",title:"Night Brushing is Most Important!",text:"Brushing before bed is extra important because less spit is made at night and germs get cozy!",fun:"Your mouth makes less spit while you sleep so brushing before bed protects you all night! 😴"},
      {emoji:"⏰",title:"Brush for Two Minutes!",text:"Most people brush too fast! Count to 120 or play a song to make sure you brush long enough.",fun:"Most kids only brush for 45 seconds, dentists want 2 full minutes! ⏰"},
      {emoji:"🎯",title:"Brush Every Surface!",text:"Don't forget the front, back, and top of every tooth, and brush your tongue too for fresh breath!",fun:"Your tongue has germs on it too, give it a little brush! 👅"},
      {emoji:"🛡️",title:"Mouth Guards Protect Teeth!",text:"When you play sports, a mouth guard protects your teeth from bumps, falls, and accidents!",fun:"A mouth guard is like a helmet for your teeth! ⚽"},
      {emoji:"😊",title:"A Healthy Smile!",text:"When you take care of your teeth, your smile shines bright and you feel great and proud!",fun:"A smile is one of the first things people notice about you, make it sparkle! 🌟"},
      {emoji:"🚿",title:"Clean Your Toothbrush!",text:"Rinse your toothbrush with water after using it and let it dry in the open air!",fun:"Germs like wet places, so let your toothbrush dry! 🦠"},
    ],
    quiz:[
      {q:"How long should you brush your teeth?",options:["2 seconds","Brush super fast","2 whole minutes ⏰","Only on weekends"],answer:2},
      {q:"What are holes in your teeth called?",options:["Freckles","🦷 Cavities","Dimples","Bubbles"],answer:1},
      {q:"How many times a day should you brush?",options:["Never","Once a week","Two times, morning and night ✌️","Twenty times"],answer:2},
      {q:"What is 100% safe for your teeth to drink?",options:["🧃 Juice","🥤 Soda","🍵 Tea","💧 Water"],answer:3},
      {q:"What do germs love to eat that makes cavities?",options:["🥦 Broccoli","💧 Water","🍬 Sugar","🥕 Carrots"],answer:2},
      {q:"What food helps make your teeth strong?",options:["🍭 Lollipops","🧁 Cupcakes","🥛 Milk and dairy","🍟 French fries"],answer:2},
      {q:"When is the most important time to brush?",options:["After lunch","Before breakfast","Right at noon","🌙 Before bed"],answer:3},
      {q:"What does a dentist do when you visit?",options:["Cut your hair","Check that your teeth are happy and healthy 🦷","Give you candy","Measure how tall you are"],answer:1},
      {q:"What snack acts like a natural toothbrush?",options:["🍫 Chocolate","🍭 Candy","🍎 Apple","🍕 Pizza"],answer:2},
      {q:"Why should you wear a mouth guard in sports?",options:["It looks cool","To run faster","To protect your teeth 🛡️","Dentists make you"],answer:2},
    ]
  },
  { id:"fitness", emoji:"🏃", label:"Move & Play", color:"#27AE60", bg:"#E9F7EF",
    desc:"Move your body and be strong!",
    source:"CDC Physical Activity Guidelines · American Heart Association · WHO",
    sourceUrl:"https://www.cdc.gov/physicalactivity",
    facts:[
      {emoji:"💪",title:"Exercise Makes You Strong!",text:"Running, jumping, dancing, and playing make your muscles bigger and your heart super strong!",fun:"Your muscles get stronger every time you use them, like charging a battery! ⚡"},
      {emoji:"🧠",title:"Exercise Helps Your Brain!",text:"Moving your body helps your brain work better! Kids who play and move a lot do great in school.",fun:"Moving your body can help you feel happy! 😊"},
      {emoji:"⏰",title:"Move for 60 Minutes!",text:"Kids should be active for at least 60 minutes every day! Playing outside totally counts!",fun:"Playing tag, riding bikes, or dancing ALL count as exercise! 🚴"},
      {emoji:"🧘",title:"Stretch After Playing!",text:"After running and jumping, stretching keeps your muscles from feeling sore and stiff.",fun:"Your muscles actually grow and get stronger while you sleep! 😴"},
      {emoji:"❤️",title:"A Strong Heart!",text:"Running and jumping make your heart muscle stronger so it can do its pumping job more easily!",fun:"A strong heart is a happy heart, take care of it! 💓"},
      {emoji:"🦴",title:"Strong Bones!",text:"Running, jumping, and hopping help your bones grow big and strong!",fun:"Active kids grow up with stronger bones that protect them their whole life! 🦴"},
      {emoji:"😴",title:"Sleep Better!",text:"Kids who run and play during the day fall asleep faster and sleep more soundly at night!",fun:"Playing hard during the day is the best recipe for a great night's sleep! 🌙"},
      {emoji:"😊",title:"Moving Makes You Happy!",text:"When you move and play, your brain helps you feel happy and calm!",fun:"Even a short 10-minute walk can make you feel better for hours! ⏰"},
      {emoji:"🤸",title:"Stretching Keeps You Bendy!",text:"Stretching keeps your body nice and bendy so you don't get hurt!",fun:"Bendy bodies get fewer ouchies. Stretch every day! 🧘"},
      {emoji:"🏊",title:"Swimming Is Amazing!",text:"Swimming works almost every muscle in your whole body at the same time, it's a super sport!",fun:"Always swim with a grown-up watching! 🌊"},
      {emoji:"⚽",title:"Team Sports Are Fun!",text:"Playing on a team teaches you how to work together, cheer for friends, and be a great sport!",fun:"Kids who play team sports make friends more easily! 🏆"},
      {emoji:"🚴",title:"Bike Riding!",text:"Riding a bike builds strong legs, helps your balance, and is super fun exercise for your heart!",fun:"Always wear a helmet when you ride! 🚵"},
      {emoji:"💧",title:"Drink Water When You Play!",text:"When you run and play, your body sweats. Drink water to stay cool and keep going strong!",fun:"You can lose lots of water when you sweat, keep drinking! 💦"},
      {emoji:"🌿",title:"Play Outside!",text:"Playing outside in nature is extra good for you, fresh air, sunshine, and green things make you feel great!",fun:"Just 5 minutes of playing in nature can boost your mood! 🌳"},
      {emoji:"👫",title:"Exercise With Friends!",text:"Playing and exercising with friends is even more fun and you keep going longer because you're having a blast!",fun:"People exercise way longer when they do it with a friend, play together! 🤝"},
    ],
    quiz:[
      {q:"How long should kids be active every day?",options:["5 minutes","10 minutes","60 minutes ⏰","All day and night"],answer:2},
      {q:"What does exercise do for your brain?",options:["Turns it off","Makes it smaller","Helps it work better and feel happier 🧠","Makes it sleepy"],answer:2},
      {q:"What should you do after running and jumping?",options:["Eat lots of candy","🧘 Stretch your muscles","Watch TV for hours","Skip dinner"],answer:1},
      {q:"What does exercise do for your heart?",options:["Makes it weaker","Makes it smaller","Has no effect","Makes it stronger 💪"],answer:3},
      {q:"Why should you drink water when you play?",options:["To gain weight","To replace water you lose when you sweat 💧","To slow down","To make exercise harder"],answer:1},
      {q:"What does running and jumping help your BONES do?",options:["Get smaller","Stay the same","Get soft","Grow big and strong 🦴"],answer:3},
      {q:"Which sport works almost every muscle all at once?",options:["♟️ Chess","🏊 Swimming","📚 Reading","😴 Napping"],answer:1},
      {q:"What happens when you exercise a lot during the day?",options:["You can't sleep","You sleep better at night 😴","You grow shorter","You feel angry"],answer:1},
      {q:"How does moving your body make you feel?",options:["Tired","Hungry","Happy and calm 😊","Angry"],answer:2},
      {q:"What is BETTER, exercise a tiny bit every day OR a LOT once a week?",options:["A lot once a week","A tiny bit every day 🌟","Both are exactly the same","Neither works"],answer:1},
    ]
  },

  // ── NEW: SLEEP ──────────────────────────────────────────────────────────────
  { id:"sleep", emoji:"😴", label:"Sleep & Rest", color:"#5B4FCF", bg:"#EEEAFF",
    desc:"Sleep helps your body and brain grow!",
    source:"American Academy of Pediatrics (AAP) · CDC Sleep Guidelines · National Sleep Foundation",
    sourceUrl:"https://www.aap.org",
    facts:[
      {emoji:"🌙",title:"Sleep is Super Important!",text:"When you sleep, your body grows, your brain rests, and you get ready for a brand new day!",fun:"Growing happens mostly at night while you sleep, sleep is like a magic growth potion! 🧪"},
      {emoji:"⏰",title:"How Long Should You Sleep?",text:"Kids your age need about 10 to 12 hours of sleep every night to feel their very best!",fun:"That means almost half your whole day should be spent sleeping! Wow! 😲"},
      {emoji:"🧠",title:"Sleep Helps You Learn!",text:"While you sleep, your brain saves everything you learned that day, like a computer saving a file!",fun:"Kids who sleep well remember things from school WAY better the next day! 📚"},
      {emoji:"😊",title:"Sleep Makes You Happy!",text:"When you get enough sleep you feel happier, calmer, and ready to have fun with your friends!",fun:"Tired brains have a much harder time feeling cheerful, sleep is a happiness boost! 🌟"},
      {emoji:"🦠",title:"Sleep Fights Germs!",text:"While you rest, your body builds up its germ-fighting power. Sleep is your shield!",fun:"Kids who sleep well get sick less often than kids who don't sleep enough! 🛡️"},
      {emoji:"🌟",title:"You Grow While You Sleep!",text:"Your body does lots of its growing while you are in a deep sleep!",fun:"You grow while you dream. Sleep is the secret ingredient! 💫"},
      {emoji:"📺",title:"Screens Before Bed!",text:"Screens like tablets and TVs trick your brain into thinking it is daytime! Turn them off 1 hour before bed.",fun:"The light from screens tells your brain to WAKE UP, not helpful at bedtime! 💡"},
      {emoji:"🌡️",title:"Cool Rooms Help You Sleep!",text:"Your body sleeps best when the room is a little cool, like a cozy cave! Not too hot, not too cold.",fun:"Your body cools down a little when you fall asleep! ❄️"},
      {emoji:"📖",title:"A Bedtime Routine Helps!",text:"Doing the same calm things every night, like reading or taking a bath, tells your brain it's sleep time!",fun:"Routines are like a bedtime lullaby for your brain! 🎵"},
      {emoji:"😴",title:"What Are Dreams?",text:"Dreams happen when your brain is busy sorting through everything that happened during your day!",fun:"Even your brain needs to 'clean up', dreams are like brain housekeeping! 🧹"},
      {emoji:"🥱",title:"Yawning Is Normal!",text:"Yawning is your body's way of saying: hey, I'm getting sleepy!",fun:"Yawning is actually contagious, seeing someone yawn makes you want to yawn too! 🫁"},
      {emoji:"🛏️",title:"Your Bed Is for Sleeping!",text:"Using your bed only for sleep helps your brain learn, bed means sleep time! It's a super helpful habit.",fun:"Your brain is always learning patterns, even bedtime patterns! 🧠"},
      {emoji:"🌿",title:"Quiet Helps You Sleep!",text:"Loud noises can wake up your sleeping brain. A quiet, dark room is the perfect sleep cave!",fun:"Some kids sleep better with a tiny bit of gentle sound, like rain or soft music! 🌧️"},
      {emoji:"💤",title:"Naps Are Great Too!",text:"Short naps during the day can help younger kids feel refreshed and ready to play and learn again!",fun:"Even some grown-ups take naps to feel fresh again! 🎨"},
      {emoji:"🌄",title:"Wake Up at the Same Time!",text:"Going to bed AND waking up at the same time every day keeps your body clock happy and healthy!",fun:"Your body has its very own clock inside, it loves a routine! ⏰"},
    ],
    quiz:[
      {q:"How much sleep do kids your age need each night?",options:["3–4 hours","5–6 hours","10–12 hours 😴","20 hours"],answer:2},
      {q:"What does your brain do with memories while you sleep?",options:["Deletes them all","Saves and sorts them 🧠","Does nothing","Makes them bigger"],answer:1},
      {q:"What should you turn off 1 hour before bed?",options:["Your imagination","📺 Screens and tablets","Your nightlight","The sun"],answer:1},
      {q:"What kind of room helps you sleep best?",options:["Hot and loud","Very bright","A little cool and quiet 🌙","Outside in the cold"],answer:2},
      {q:"Why is sleep important for growing?",options:["You grow from eating only","Growth happens only during school","Your body does lots of growing while you sleep 🌟","Growing only happens in summer"],answer:2},
      {q:"What do dreams do?",options:["They are scary always","They help your brain sort through your day 💤","They give you superpowers","They mean you're sick"],answer:1},
      {q:"What is a bedtime ROUTINE?",options:["Eating candy before bed","Doing the same calm things every night","Staying up as late as you can","Watching TV until you fall asleep"],answer:1},
      {q:"What does sleep do to help you fight germs?",options:["Nothing","Sleep makes you weaker","Your body builds germ-fighters while you sleep 🛡️","Germs go to sleep too"],answer:2},
      {q:"Why do tired kids feel grumpy?",options:["They ate too much","Tired brains have a harder time feeling happy 😊","They are pretending","Grumpiness has nothing to do with sleep"],answer:1},
      {q:"What is the BEST time to go to bed?",options:["Any random time","As late as possible","At the same time every night ⏰","Only when you feel very tired"],answer:2},
    ]
  },
  { id:"habits", emoji:"✨", label:"Healthy Habits", color:"#E91E8C", bg:"#FDE8F4",
    desc:"Small habits make a big difference!",
    source:"CDC Healthy Living · American Academy of Pediatrics · WHO Child Health",
    sourceUrl:"https://www.cdc.gov/healthyliving",
    facts:[
      {emoji:"☀️",title:"Start the Day Right!",text:"Waking up at the same time every day helps your body know when to feel awake and when to sleep!",fun:"Your body has its own alarm clock built right inside it! ⏰"},
      {emoji:"🚰",title:"Drink Water First Thing!",text:"After sleeping all night, your body is thirsty! Drinking water first thing in the morning wakes you right up!",fun:"You lose water just by breathing at night, water is the best wake-up drink! 💧"},
      {emoji:"📚",title:"Read Every Day!",text:"Reading even for just 15 minutes a day makes your brain stronger and your imagination bigger!",fun:"Kids who read every day know thousands more words than kids who don't! 🌟"},
      {emoji:"🧹",title:"Tidy Up Your Space!",text:"Keeping your room and desk tidy helps your brain feel calm and makes it easier to focus and learn!",fun:"A tidy room makes it easy to find your toys! 🧠"},
      {emoji:"🙏",title:"Say Thank You!",text:"Saying thank you and being grateful actually makes YOU feel happier and healthier every day!",fun:"Saying thank you makes other people smile too! 😊"},
      {emoji:"📵",title:"Take Breaks from Screens!",text:"Giving your eyes a rest from screens every hour keeps them healthy and helps your brain recharge!",fun:"Look out a window for a little while to rest your eyes! 👁️"},
      {emoji:"🌿",title:"Spend Time Outside!",text:"Fresh air and nature help your brain calm down, boost your mood, and keep you feeling your best!",fun:"Just 5 minutes of playing in nature can make you feel happier! 🌳"},
      {emoji:"🤝",title:"Be Kind Every Day!",text:"Doing something kind for someone else, like sharing or helping, actually makes YOU feel great too!",fun:"Being kind feels good for you AND your friends! 💛"},
      {emoji:"🎨",title:"Be Creative!",text:"Drawing, building, singing, or dancing every day keeps your brain sharp and your feelings healthy!",fun:"Making art helps your brain think in new ways! 🌈"},
      {emoji:"💬",title:"Talk to Someone You Trust!",text:"Telling a grown-up you love about your day, the good parts AND the hard parts, helps you feel close to them!",fun:"Talking about your day helps you remember it! 🧠"},
      {emoji:"🦷",title:"Brush Before Bed!",text:"Brushing your teeth every single night before bed is one of the most important habits you can have!",fun:"Nighttime brushing is more important than morning brushing because germs love to work while you sleep! 🌙"},
      {emoji:"😴",title:"Wind Down Before Bed!",text:"Doing calm things before bed, like reading or drawing, tells your brain it is almost sleep time!",fun:"Kids who have a calming bedtime routine fall asleep faster and sleep better! zzz 😴"},
      {emoji:"🥗",title:"Eat at the Table!",text:"Sitting down to eat, without screens, helps your tummy know how much food it needs and makes meals more fun!",fun:"Families who eat together tend to be healthier and happier! 🍽️"},
      {emoji:"🏃",title:"Move a Little Every Hour!",text:"Getting up and moving around every hour keeps your blood flowing and your brain feeling fresh!",fun:"Sitting too long can make it hard to pay attention. Moving helps! ⚡"},
      {emoji:"🌙",title:"Same Bedtime Every Night!",text:"Going to bed at the same time every night helps your body clock stay healthy and makes mornings easier!",fun:"Kids who have a regular bedtime are less tired and happier during the day! ⭐"},
    ],
    quiz:[
      {q:"What is a great thing to drink first thing in the morning?",options:["🧃 Juice","🥤 Soda","💧 Water","☕ Coffee"],answer:2},
      {q:"How often should you take a break from screens?",options:["Never","Only on weekends","Every hour 👁️","Once a day"],answer:2},
      {q:"How does being kind make YOU feel?",options:["Sad","Tired","Happy and good inside 💛","Hungry"],answer:2},
      {q:"How many minutes of reading a day makes your brain stronger?",options:["0 minutes","Just 15 minutes! 📚","5 hours","Only at school"],answer:1},
      {q:"What does going to bed at the same time every night help?",options:["Makes mornings harder","Your body clock stays healthy ⭐","Makes you dream more","Has no effect"],answer:1},
      {q:"What does spending time in nature do?",options:["Makes you cold","Boosts your mood and calms your brain 🌿","Makes you tired","Only helps animals"],answer:1},
      {q:"Why should you tidy up your space?",options:["Just to make adults happy","It has no effect","Helps your brain feel calm and focused 🧠","Makes it harder to find things"],answer:2},
      {q:"What does saying thank you do?",options:["Nothing special","Makes you feel happier and healthier 🙏","Only helps other people","Makes you seem weak"],answer:1},
      {q:"When should you brush your teeth?",options:["Only in the morning","Only when they feel dirty","Every morning AND night 🦷","Once a week"],answer:2},
      {q:"What does moving around every hour do for your brain?",options:["Makes it tired","Has no effect","Helps you pay attention ⚡","Makes you dizzy"],answer:2},
    ]
  }
];

// ── LANGUAGES ─────────────────────────────────────────────────────────────────
// All translations are built in: no API calls, works offline, switches instantly.
const LANGS = [
  { code:"en", label:"English" },
  { code:"tl", label:"Tagalog" },
  { code:"es", label:"Español" },
];
const LANG_KEY = "bodysmart-lang";

const UI = {
  en: {
    language:"Language", tagline:"Explore · Learn · Stay Healthy!", home:"🏠 Home",
    pickTopic:"Pick a Topic to Explore!", tapPicture:"Tap a picture to start learning 👇",
    yourStars:"⭐ Your Stars ⭐", aboutBtn:"📚 About This App & Our Sources",
    aboutTitle:"About BodySmart Kids",
    aboutText:"All health facts in this app are based on evidence from trusted, peer-reviewed medical and public health organizations. Content is reviewed and aligned with national pediatric health guidelines.",
    sources:"📖 Sources:", learnMore:"🌐 Learn more:", keyOrgs:"🏥 Key Organizations Referenced:",
    disclaimerLabel:"Disclaimer:",
    disclaimer:"This app is an educational tool designed for children. It is not intended to replace advice from a licensed healthcare professional. Always consult your doctor or pediatrician for personal health guidance.",
    backToTopics:"🏠 Back to Topics", learnFacts:"📖 Learn Fun Facts!", takeQuiz:"🎯 Take the Quiz!",
    bestScore:"Your best score:", funFact:"🤩 Fun Fact!", evidence:"Evidence-based source:",
    nextFact:"Next Fact! →", ready:"I'm Ready! ✅",
    question:(n,m)=>`Question ${n} of ${m}`,
    correct:"🎉 Amazing! You got it right!", answerIs:"💡 The answer is:",
    nextQuestion:"Next Question! →", seeStars:"See My Stars! ⭐",
    perfect:"PERFECT!", greatJob:"Great Job!", goodTry:"Good Try!",
    youGot:(n,m)=>`You got ${n} out of ${m} right!`,
    msgPerfect:"You are a Health Explorer Champion! 🦸",
    msgGood:"You know so much about your health! Keep learning!",
    msgTry:"Keep practicing. You're getting smarter every day! 💪",
    tryAgain:"🔄 Try the Quiz Again!", readAgain:"📖 Read the Facts Again", anotherTopic:"🏠 Pick Another Topic!",
    madeWith:"Made with ❤️ by", poweredBy:"BodySmart Kids · Powered by",
  },
  tl: {
    language:"Wika", tagline:"Tumuklas · Matuto · Manatiling Malusog!", home:"🏠 Home",
    pickTopic:"Pumili ng Paksa!", tapPicture:"Pindutin ang larawan para magsimulang matuto 👇",
    yourStars:"⭐ Ang Iyong mga Bituin ⭐", aboutBtn:"📚 Tungkol sa App at mga Sanggunian",
    aboutTitle:"Tungkol sa BodySmart Kids",
    aboutText:"Ang lahat ng impormasyong pangkalusugan sa app na ito ay batay sa ebidensya mula sa mga mapagkakatiwalaang organisasyong medikal at pampublikong kalusugan. Sinuri ang nilalaman at nakaayon ito sa mga pambansang gabay sa kalusugan ng mga bata.",
    sources:"📖 Mga Sanggunian:", learnMore:"🌐 Alamin pa:", keyOrgs:"🏥 Mga Pangunahing Organisasyon:",
    disclaimerLabel:"Paalala:",
    disclaimer:"Ang app na ito ay kagamitang pang-edukasyon para sa mga bata. Hindi nito pinapalitan ang payo ng isang lisensyadong propesyonal sa kalusugan. Laging kumonsulta sa inyong doktor o pediatrician para sa personal na gabay sa kalusugan.",
    backToTopics:"🏠 Bumalik sa mga Paksa", learnFacts:"📖 Matuto ng Masasayang Kaalaman!", takeQuiz:"🎯 Sagutan ang Quiz!",
    bestScore:"Ang pinakamataas mong marka:", funFact:"🤩 Alam Mo Ba?", evidence:"Sangguniang batay sa ebidensya:",
    nextFact:"Susunod! →", ready:"Handa Na Ako! ✅",
    question:(n,m)=>`Tanong ${n} sa ${m}`,
    correct:"🎉 Galing! Tama ka!", answerIs:"💡 Ang sagot ay:",
    nextQuestion:"Susunod na Tanong! →", seeStars:"Tingnan ang mga Bituin Ko! ⭐",
    perfect:"PERPEKTO!", greatJob:"Magaling!", goodTry:"Magandang Subok!",
    youGot:(n,m)=>`Tama ang ${n} sa ${m} mong sagot!`,
    msgPerfect:"Ikaw ay isang Kampeon ng Kalusugan! 🦸",
    msgGood:"Ang dami mong alam tungkol sa kalusugan mo! Patuloy na matuto!",
    msgTry:"Patuloy na magsanay. Tumatalino ka araw-araw! 💪",
    tryAgain:"🔄 Subukan Ulit ang Quiz!", readAgain:"📖 Basahin Ulit ang mga Kaalaman", anotherTopic:"🏠 Pumili ng Ibang Paksa!",
    madeWith:"Ginawa nang may ❤️ ng", poweredBy:"BodySmart Kids · Hatid ng",
  },
  es: {
    language:"Idioma", tagline:"¡Explora · Aprende · Mantente Sano!", home:"🏠 Inicio",
    pickTopic:"¡Elige un Tema para Explorar!", tapPicture:"Toca una imagen para empezar a aprender 👇",
    yourStars:"⭐ Tus Estrellas ⭐", aboutBtn:"📚 Sobre Esta App y Nuestras Fuentes",
    aboutTitle:"Sobre BodySmart Kids",
    aboutText:"Toda la información de salud en esta app se basa en evidencia de organizaciones médicas y de salud pública confiables y revisadas por expertos. El contenido está revisado y alineado con las guías nacionales de salud infantil.",
    sources:"📖 Fuentes:", learnMore:"🌐 Más información:", keyOrgs:"🏥 Organizaciones Principales:",
    disclaimerLabel:"Aviso:",
    disclaimer:"Esta app es una herramienta educativa para niños. No sustituye los consejos de un profesional de la salud con licencia. Consulta siempre a tu médico o pediatra para recibir orientación sobre tu salud.",
    backToTopics:"🏠 Volver a los Temas", learnFacts:"📖 ¡Aprende Datos Divertidos!", takeQuiz:"🎯 ¡Haz el Quiz!",
    bestScore:"Tu mejor puntaje:", funFact:"🤩 ¡Dato Curioso!", evidence:"Fuente basada en evidencia:",
    nextFact:"¡Siguiente Dato! →", ready:"¡Estoy Listo! ✅",
    question:(n,m)=>`Pregunta ${n} de ${m}`,
    correct:"🎉 ¡Increíble! ¡Acertaste!", answerIs:"💡 La respuesta es:",
    nextQuestion:"¡Siguiente Pregunta! →", seeStars:"¡Ver Mis Estrellas! ⭐",
    perfect:"¡PERFECTO!", greatJob:"¡Buen Trabajo!", goodTry:"¡Buen Intento!",
    youGot:(n,m)=>`¡Acertaste ${n} de ${m}!`,
    msgPerfect:"¡Eres un Campeón Explorador de la Salud! 🦸",
    msgGood:"¡Sabes mucho sobre tu salud! ¡Sigue aprendiendo!",
    msgTry:"Sigue practicando. ¡Cada día eres más listo! 💪",
    tryAgain:"🔄 ¡Intenta el Quiz Otra Vez!", readAgain:"📖 Lee los Datos Otra Vez", anotherTopic:"🏠 ¡Elige Otro Tema!",
    madeWith:"Hecho con ❤️ por", poweredBy:"BodySmart Kids · Impulsado por",
  },
};

// Organization names are proper names, so they stay in English in every language.
const ORGS = [
  ["CDC","Centers for Disease Control and Prevention"],
  ["NIH","National Institutes of Health"],
  ["WHO","World Health Organization"],
  ["ADA","American Dental Association"],
  ["APA","American Psychological Association"],
  ["AHA","American Heart Association"],
  ["USDA","MyPlate Nutrition Guidelines"],
  ["AAP","American Academy of Pediatrics"],
  ["NSF","National Sleep Foundation"],
  ["KidsHealth.org","Nemours Children's Health"],
];

// Topic content per language. Same order as TOPICS so quiz answers line up.
// facts: [title, text, fun]   quiz: [question, [option A, B, C, D]]
const CONTENT = {
  tl: {
    body: { label:"Ang Aking Katawan", desc:"Alamin ang tungkol sa iyong kahanga-hangang katawan!",
    facts:[
      ["Ang Iyong Puso", "Ang puso mo ay isang kalamnan na nagbobomba ng dugo sa buong katawan mo. Tumitibok ito, dug-dug, buong araw at buong gabi!", "Ilagay ang kamay mo sa dibdib mo. Nararamdaman mo ba? Iyan ang puso mo na nagsasabing hello! 👋"],
      ["Ang Iyong Baga", "May dalawa kang baga sa loob ng dibdib mo. Kapag huminga ka nang malalim, lumalaki sila na parang lobo!", "Huminga nang pinakamalalim na kaya mo. Ang baga mo ay parang kahanga-hangang lobo! 💨"],
      ["Ang Iyong Utak", "Ang utak mo ay nasa loob ng ulo mo at siya ang nagsasabi sa buong katawan mo kung ano ang gagawin. Parang siya ang boss mo!", "Hindi natutulog ang utak mo. Siya pa nga ang gumagawa ng mga panaginip mo sa gabi! 🌙"],
      ["Ang Iyong Ngipin", "Ang una mong mga ngipin ay tinatawag na gatas na ngipin. Paglaki mo, tutubo ang mas matibay na ngipin ng matanda!", "Bilangin ang ngipin mo gamit ang dila mo. Karamihan sa mga batang kindergarten ay may 20! 😁"],
      ["Ang Iyong Buto", "Ang mga buto ang sumusuporta sa katawan mo, parang balangkas ng bahay. Kung walang buto, lalambot ka na parang gulaman!", "Mas marami ang buto ng sanggol kaysa sa matanda. Nagdidikit ang ilang buto habang lumalaki ka! 🦴"],
      ["Ang Iyong Kalamnan", "Tinutulungan ka ng mga kalamnan na tumakbo, tumalon, yumakap, at ngumiti! Nasa buong katawan mo sila, sa ilalim ng balat.", "Gumagamit ng kalamnan sa mukha ang pagngiti. Ngumiti nang malaki ngayon! 😄"],
      ["Ang Iyong Mata", "Ang mga mata mo ang tumutulong sa iyo na makita ang magagandang kulay at hugis sa paligid mo!", "Milyon-milyong kulay ang kayang makita ng mata mo, pati mga kulay na wala pang pangalan! 🌈"],
      ["Ang Iyong Tainga", "Sinasalo ng tainga mo ang mga tunog para marinig mo ang musika, mga boses, at nakakatawang ingay!", "Nakaririnig pa rin ang tainga mo kahit mahimbing ang tulog mo! 🎵"],
      ["Ang Iyong Ilong", "Ang ilong mo ang tumutulong sa iyo na maamoy ang masarap na pagkain at mga bulaklak. Binabalaan ka rin nito kapag may mabaho!", "Naaamoy mo ang cookies na niluluto kahit malayo ka pa! 🍪"],
      ["Ang Iyong Dila", "Tinutulungan ka ng dila mo na malasahan ang matamis, maalat, maasim, at masarap na pagkain! Tumutulong din ito sa pagsasalita.", "Ang maliliit na taste buds sa dila mo ay nagpapadala ng mensahe ng lasa sa utak mo! 😋"],
      ["Ang Iyong Dugo", "Naglalakbay ang dugo sa buong katawan mo at nagdadala ng pagkain at hangin sa bawat bahagi mo. Lumalaban din ito sa mikrobyo!", "Dinadala ng dugo mo ang hangin mula sa baga papunta sa buong katawan mo! 🩸"],
      ["Ang Iyong Kamay", "Kaya ng kamay mo na humawak, pumisil, gumuhit, pumalakpak, kumaway, at gumawa ng napakaraming bagay araw-araw!", "Humahaba nang kaunti ang mga kuko mo bawat buwan! 💅"],
      ["Ang Iyong Paa", "Dinadala ka ng paa mo kahit saan ka pumunta: tumatakbo, tumatalon, sumasayaw, at naglalakad nang patiyad!", "Napakalayo ang malalakad mo sa buong buhay mo, parang paikot sa buong mundo! 🌍"],
      ["Ang Iyong Balat", "Binabalot ng balat mo ang buong katawan mo at pinoprotektahan ang lahat ng nasa loob mo!", "Kapag nagasgas ka, kaya ng balat mo na ayusin ang sarili nito! 🌟"],
      ["Ang Iyong Tiyan", "Dinudurog ng tiyan mo ang pagkain hanggang maging maliliit na piraso para magamit ng katawan mo bilang enerhiya!", "Kumakalam ang tiyan mo kapag wala itong laman at gutom ka na! 🐛"]],
    quiz:[
      ["Ano ang tumitibok nang dug-dug sa loob ng dibdib mo?", ["🧠 Ang utak mo", "❤️ Ang puso mo", "🦷 Isang ngipin", "🦴 Isang buto"]],
      ["Ano ang ginagamit mo sa paghinga?", ["🦷 Ngipin", "🦴 Buto", "🫁 Baga", "👅 Dila"]],
      ["Ano ang boss ng buong katawan mo?", ["Ang tiyan mo", "Ang paa mo", "Ang kamay mo", "🧠 Ang utak mo"]],
      ["Ano ang sumusuporta sa katawan mo na parang balangkas?", ["🩸 Dugo", "🦴 Buto", "👁️ Mata", "💪 Kalamnan"]],
      ["Ano ang tumutulong sa iyo na malasahan ang masarap na pagkain?", ["👂 Tainga", "👃 Ilong", "👁️ Mata", "👅 Dila"]],
      ["Ano ang bumabalot at nagpoprotekta sa buong katawan mo?", ["Ang buhok mo", "Ang balat mo", "Ang kuko mo", "Ang sapatos mo"]],
      ["Ano ang naitutulong ng kalamnan sa iyo?", ["Matulog buong araw", "Tumakbo at tumalon", "Lumasa ng pagkain", "Makakita ng kulay"]],
      ["Ano ang kumakalam kapag gutom ka?", ["Ang puso mo", "Ang utak mo", "Ang tiyan mo", "Ang baga mo"]],
      ["Ano ang naitutulong ng mata mo?", ["Makarinig ng tunog", "Makaamoy ng bulaklak", "Makakita ng kulay", "Makatikim ng cookies"]],
      ["Ano ang nagdadala ng pagkain at hangin sa lahat ng bahagi ng katawan mo?", ["🦴 Buto", "💪 Kalamnan", "🩸 Dugo", "🦷 Ngipin"]]]},
    food: { label:"Masustansyang Pagkain", desc:"Ang pagkain ang nagbibigay sa iyo ng lakas para maglaro at lumaki!",
    facts:[
      ["Kainin ang Gulay!", "Ang mga gulay tulad ng broccoli at karot ay may espesyal na kapangyarihan na tumutulong sa katawan mo na lumaki at lumakas!", "Tumutulong ang karot na panatilihing malusog ang mata mo! 🥕👀"],
      ["Masarap ang Prutas!", "Ang mga prutas tulad ng mansanas, saging, at strawberry ay nagbibigay ng lakas sa katawan mo para tumakbo at maglaro buong araw!", "May sariling balot ang saging kaya madali itong gawing meryenda! 🍌😊"],
      ["Uminom ng Tubig!", "Tinutulungan ng tubig ang bawat bahagi ng katawan mo na gumana nang tama. Uminom nito buong araw!", "Mahigit kalahati ng katawan mo ay tubig. Halos tubig ka na! 💧"],
      ["Pinatitibay ng Gatas ang Buto!", "Ang gatas, keso, at yogurt ay tumutulong na patibayin ang buto at ngipin mo!", "Tumutulong ang gatas para lumaki at tumibay ang buto mo! 💪"],
      ["Itlog at Beans!", "Ang itlog, beans, at manok ay tumutulong sa paglaki ng kalamnan mo. Para silang maliliit na tagabuo ng katawan mo!", "Bawat subo ng itlog o beans ay tumutulong sa pagbuo ng kalamnan mo! 🏋️"],
      ["Nagbibigay ng Lakas ang Tinapay!", "Ang tinapay, kanin, at pasta ay nagbibigay ng gasolina sa katawan mo para tumakbo, tumalon, at maglaro buong araw!", "Ang brown rice at whole wheat na tinapay ay nagbibigay ng lakas na matagal tumagal! 🔥"],
      ["Kainin ang Bahaghari!", "Iba-iba ang naibibigay ng iba't ibang kulay ng prutas at gulay sa katawan mo. Subukan ang bawat kulay!", "Kapag mas maraming kulay sa plato mo, mas maraming mabuti ang nakukuha ng katawan mo! 🎨"],
      ["Napakahalaga ng Almusal!", "Ang pagkain ng almusal ay parang paglalagay ng gasolina sa kotse. Kailangan ng katawan at utak mo ng lakas para simulan ang araw!", "Mas masaya at mas mahusay matuto sa paaralan ang mga batang nag-aalmusal! 📚"],
      ["Huwag Masyadong Matamis!", "Masarap ang kendi at cookies, pero ang sobrang asukal ay makasisira sa ngipin mo at magpapapagod sa iyo.", "Masayang pagkain ang matamis, pero kaunti lang paminsan-minsan! 😬"],
      ["Espesyal ang Berries!", "Ang blueberry, strawberry, at raspberry ay maliliit na superfood na nagpoprotekta sa katawan mo!", "Tinatawag minsan ang blueberry na brain berries dahil tumutulong sila sa pag-iisip mo! 🔵"],
      ["Masaya ang Malutong na Pagkain!", "Ang malulutong na gulay at prutas tulad ng mansanas at karot ay tumutulong pa sa paglilinis ng ngipin mo habang ngumunguya ka!", "Ang mansanas ay parang toothbrush ng kalikasan! 🪥"],
      ["Pagkain sa Utak ang Isda!", "Ang mga isda tulad ng salmon at tuna ay may espesyal na laman na tumutulong sa utak mo na lumaki nang malusog!", "Kulay rosas ang salmon dahil sa kinakain nito, tulad ng mga flamingo! 🐠"],
      ["Tumutulong ang Dalandan sa Paggaling!", "Ang dalandan at kalamansi ay may vitamin C. Tumutulong ang vitamin C sa paggaling ng sugat at pinananatili kang malusog!", "Tumutulong din ang vitamin C para hindi ka madalas magkasakit! 🌟"],
      ["Maliliit na Superhero ang Beans!", "Kahanga-hanga ang beans! Tumutulong sila para lumakas ka at maging masaya ang tiyan mo.", "Ang beans ay isa sa mga unang pagkaing itinanim ng tao sa bukid, libo-libong taon na ang nakalipas! 🌱"],
      ["Kumain nang Dahan-dahan!", "Ang dahan-dahang pagkain ay nagbibigay ng oras sa tiyan mo para sabihin sa utak mo na busog ka na. Huwag magmadali!", "Mga 20 minuto bago masabi ng tiyan mo sa utak mo na busog ka na! ⏰"]],
    quiz:[
      ["Anong pagkain ang tumutulong na panatilihing malusog ang mata mo?", ["🍕 Pizza", "🍰 Cake", "🥕 Karot", "🍟 Fries"]],
      ["Ano ang nagpapatibay nang husto sa buto mo?", ["🍬 Kendi", "🥤 Soda", "🥛 Gatas", "🍟 Chips"]],
      ["Ano ang dapat mong inumin nang pinakamarami araw-araw?", ["🧃 Juice", "🥤 Soda", "🍵 Tsaa", "💧 Tubig"]],
      ["Aling kainan ang nagbibigay ng lakas sa utak mo para simulan ang araw?", ["Hindi kailangang kumain", "🍽️ Almusal", "Tanghalian", "Hapunan"]],
      ["Anong kulay ng pagkain ang pinakamabuti para sa katawan mo?", ["Puti lang", "Kayumanggi lang", "Maraming kulay! 🌈", "Dilaw lang"]],
      ["Ano ang tinutulungang buuin ng itlog at beans?", ["Mas mahabang buhok", "💪 Matibay na kalamnan", "Mas malinaw na paningin", "Mas malaking tainga"]],
      ["Aling meryenda ang maliit na superfood para sa utak mo?", ["🍩 Donut", "🍟 Fries", "🫐 Blueberry", "🍭 Lollipop"]],
      ["Bakit dapat kang kumain nang dahan-dahan?", ["Para magmukhang sosyal", "Para masabi ng tiyan mo sa utak mo na busog ka na", "Para pumangit ang lasa ng pagkain", "Para makatulog agad"]],
      ["Ano ang naibibigay ng tinapay at pasta sa katawan mo?", ["Mas matibay na buto", "Mas malinaw na pandinig", "Lakas para maglaro", "Mas mataas na tangkad"]],
      ["Ano ang nangyayari kapag sobra ang kain mo ng asukal?", ["Magkakaroon ka ng superpowers", "Puwedeng sumakit ang ngipin mo at mapagod ka", "Tatangkad ka", "Bibilis ang takbo mo"]]]},
    hygiene: { label:"Pagiging Malinis", desc:"Ang paghuhugas ay naglalayo sa mikrobyo!",
    facts:[
      ["Maghugas ng Kamay!", "Ang paghuhugas ng kamay gamit ang sabon ay pumipigil sa maliliit na mikrobyo na magpasakit sa iyo. Kuskos, kuskos, kuskos!", "Kantahin ang Happy Birthday nang DALAWANG beses habang naghuhugas. Iyan ang tamang tagal! 🎵🎂"],
      ["Magsipilyo ng Ngipin!", "Magsipilyo sa umaga at sa gabi para matanggal ang maliliit na sugar bugs na sumisira sa ngipin!", "Gustong kainin ng sugar bugs ang ngipin mo, pero tinatakot sila ng toothbrush mo! 🦷"],
      ["Mahalaga ang Paliligo!", "Ang paliligo ay naghuhugas ng lahat ng dumi at mikrobyo na nakuha mo sa buong araw!", "Binabalot ng balat mo ang buong katawan mo, kaya panatilihin itong malinis at masaya! 🛡️"],
      ["Bumahing sa Siko!", "Kapag babahing o uubo ka, ilagay ang siko mo sa harap ng mukha mo, parang kapa ng superhero!", "Ang isang bahing ay puwedeng magtalsik ng maliliit na mikrobyo nang napakalayo! 💨"],
      ["Mag-shampoo ng Buhok!", "Ang paghuhugas ng buhok ay nag-aalis ng dumi at langis na naiipon sa ulo mo kapag naglalaro ka sa labas!", "Humahaba nang kaunti ang buhok mo bawat linggo! 💇"],
      ["Huwag Kalimutan ang Paa!", "Puwedeng bumaho ang paa! Hugasan ito ng sabon kapag naliligo para manatiling presko at masaya.", "Pinagpapawisan nang husto ang paa. Kaya bumabaho ang medyas! 😅"],
      ["Panatilihing Maikli at Malinis ang Kuko!", "Kapag maikli ang kuko mo, hindi makapagtatago ang mikrobyo sa ilalim nito at hindi makapapasok sa bibig mo!", "Humahaba nang kaunti ang kuko bawat buwan, sakto para kailanganing gupitin! ✋"],
      ["Magsuot ng Malinis na Damit!", "Ang malinis na damit araw-araw ay nagpapabango at nagpapagaan ng pakiramdam mo! Ang maruming damit ay puwedeng magkalat ng mikrobyo.", "Ang pagsusuot ng bagong labang damit ay parang bagong simula ng araw! 🧺"],
      ["Gumamit ng Tissue!", "Kapag tumutulo ang sipon mo, gumamit ng tissue at itapon ito. Huwag gamitin ang kamay o manggas mo!", "Ang isang bahing ay puwedeng magkalat ng NAPAKARAMING maliliit na patak ng mikrobyo sa hangin! 💦"],
      ["Kahanga-hanga ang Sabon!", "May espesyal na kapangyarihan ang sabon. Binabasag nito ang mikrobyo at hinuhugasan papunta sa kanal!", "Naimbento ang sabon libo-libong taon na ang nakalipas ng matatalinong tao! 🧙"],
      ["Panatilihing Maayos ang Iyong Lugar!", "Ang pagliligpit ng kuwarto mo ay nangangahulugang mas kaunting alikabok at dumi, kaya mas kaunti ang magpapabahing sa iyo!", "Ang maayos na kuwarto ay tumutulong sa iyo na makatulog nang mas mahimbing at maging mas kalmado! 🌙"],
      ["Tumutulong ang Tulog Laban sa Mikrobyo!", "Kapag natutulog ka, nagsisikap nang husto ang katawan mo na labanan ang mikrobyo at pagalingin ka. Gamot ang pahinga!", "Mas bihirang magkasakit ang mga batang sapat ang tulog! 😴"],
      ["Hindi Nakikita ang Mikrobyo!", "Hindi mo nakikita ang mikrobyo pero nasa lahat ng lugar sila! Ang paghuhugas ng kamay ang pinakamalakas mong superpower laban sa kanila.", "Maraming mikrobyo ang dumidikit sa cellphone at tablet. Maghugas ng kamay nang madalas! 📱"],
      ["Maganda ang Sariwang Hangin!", "Ang paglabas para sa sariwang hangin at pagbubukas ng bintana ay tumutulong na panatilihing malinis at malusog ang hangin sa bahay mo!", "Tumutulong talaga ang sikat ng araw sa pagpatay ng ilang mikrobyo sa labas! ☀️"],
      ["Magsipilyo nang Dalawang Minuto!", "Ang pagsisipilyo nang buong dalawang minuto ay sinisiguradong malinis ang lahat ng ngipin mo: harap, likod, at gilid!", "Puwede kang magpatugtog ng kanta habang nagsisipilyo para sigurado kang sapat ang tagal! 🎶"]],
    quiz:[
      ["Gaano katagal ka dapat maghugas ng kamay?", ["Napakabilis 🏃", "Isang segundo", "Kantahin ang Happy Birthday nang DALAWANG beses", "Buong araw"]],
      ["Ilang beses sa isang araw ka dapat magsipilyo?", ["Hindi kailanman 🙈", "Isang beses", "Dalawang beses ✌️", "Sampung beses"]],
      ["Saan ka dapat bumahing?", ["Sa kaibigan mo", "Sa hangin", "Sa kamay mo", "Sa siko mo 💪"]],
      ["Ano ang ginagawa ng sabon sa mikrobyo?", ["Pinalalaki sila", "Pinagagalit sila", "Binabasag sila at hinuhugasan", "Ginagawa silang alaga"]],
      ["Bakit tayo naliligo?", ["Para lang sa saya", "Para mahugasan ang dumi at mikrobyo", "Para mabasa ang damit natin", "Para lang lumamig"]],
      ["Ano ang dapat mong gamitin kapag tumutulo ang sipon mo?", ["Ang manggas mo", "Ang kamay mo", "Tissue 🧻", "Ang damit mo"]],
      ["Bakit dapat kang magsuot ng malinis na damit?", ["Para lang magmukhang maganda", "Para malayo ang mikrobyo at mabango ka", "Walang halaga ang damit", "Para may labahan"]],
      ["Ano ang tumutulong sa katawan mo na labanan ang mikrobyo habang tulog ka?", ["Walang nangyayari", "Nagsisikap nang husto ang katawan mo laban sa mikrobyo", "Lumiliit ka", "Lumalaki ang mikrobyo"]],
      ["Bakit dapat maikli ang kuko mo?", ["Mas ligtas ang mahabang kuko", "Mas maganda ang maikling kuko", "Hindi makapagtatago ang mikrobyo sa ilalim ng maikling kuko", "Mas mabagal humaba ang maikling kuko"]],
      ["Ano ang pinakamalakas mong superpower laban sa mikrobyong hindi nakikita?", ["Mabilis na pagtakbo", "Pagtatago", "🙌 Paghuhugas ng kamay", "Pagkain ng kendi"]]]},
    feelings: { label:"Ang Aking Damdamin", desc:"Okay lang ang lahat ng damdamin. Pag-usapan natin sila!",
    facts:[
      ["Masaya!", "Ang saya ay ang mainit at maaliwalas na pakiramdam kapag may magandang nangyari, tulad ng yakap o paglalaro kasama ang kaibigan!", "Ang pagngiti ay nagpapasaya pa LALO sa utak mo! Subukan mo ngayon 😊"],
      ["Malungkot", "Lahat ay nalulungkot paminsan-minsan. Kapag malungkot ka, makatutulong na kausapin ang isang nakatatandang mahal at pinagkakatiwalaan mo.", "Malusog ang pag-iyak. Tinutulungan ng luha ang katawan mo na ilabas ang malalaking damdamin! 💧"],
      ["Galit", "Normal lang ang magalit! Kapag galit ka, subukang huminga nang malalim nang 3 beses. Talagang epektibo!", "Ang malalaki at mabagal na paghinga ay nagpapadala ng mensaheng kumalma diretso sa utak mo! 🧘"],
      ["Takot", "Lahat ay natatakot paminsan-minsan, pati mga matatanda! Kausapin ang taong pinagkakatiwalaan mo para hindi ka mag-isa.", "Ang pagiging matapang ay paggawa ng isang bagay kahit TAKOT ka. Iyan ang tunay na kahulugan! 🦁"],
      ["Nahihiya", "Ang hiya ay ang mainit at hindi mapakaling pakiramdam kapag may nakakatawang nangyari at nakatingin ang lahat. Lahat ay nakararanas nito, at mabilis itong nawawala!", "Kahit ang pinakamatapang na matatanda ay nahihiya rin. Normal na normal ito! 😅"],
      ["Naiinis", "Ang inis ay kapag parang napakahirap ng isang bagay. Okay lang! Magpahinga, huminga, at subukan ulit.", "Maraming magagandang bagay ang nagawa pagkatapos ng MARAMING subok. Huwag sumuko! 💡"],
      ["Excited!", "Ang pagka-excite ay ang parang kumukulo at hindi mapakaling pakiramdam bago mangyari ang isang bagay na masaya!", "Bumibilis nang kaunti ang tibok ng puso mo kapag excited ka! ⚡"],
      ["Ipinagmamalaki!", "Ang pagmamalaki ay ang napakagandang pakiramdam pagkatapos mong magsikap at gumawa ng mahusay. Pinaghirapan mo iyan!", "Ang pagmamalaki sa sarili ay nagsasabi sa utak mo na sumubok pa ng mga bagong bagay! 🌟"],
      ["Minamahal", "Ang pagmamahal ay nagpaparamdam sa iyo na ligtas, mainit, at komportable. Puwede kang magmahal ng pamilya, kaibigan, at alagang hayop.", "Ang isang mahigpit na yakap ay makatutulong para kumalma at sumaya ka! 🤗"],
      ["Nag-aalala", "Ang pag-aalala ay ang pag-iisip tungkol sa isang bagay na baka magkamali. Ang pag-uusap tungkol sa alalahanin ay nagpapaliit dito!", "Ang pagguhit ng alalahanin mo o pagkukuwento nito sa iba ay makatutulong para hindi ito masyadong nakakatakot! ✏️"],
      ["Kalmado", "Ang kalmado ay ang mapayapa at tahimik na pakiramdam kapag maayos ang lahat. Napakagandang pakiramdam ito na dapat sanayin!", "Ang mabagal at malalim na paghinga ay parang mahika na naglilipat sa utak mo sa kalmadong mode! 🌊"],
      ["Nagbabago ang Damdamin!", "Walang damdaming nagtatagal magpakailanman. Kahit ang pinakamabibigat na damdamin, tulad ng mga ulap, ay laging lumilipas at nagbabago.", "Lumilipas ang bawat damdamin mo at may bagong dumarating! ⏱️"],
      ["Pag-usapan ang Damdamin!", "Ang pagkukuwento tungkol sa damdamin mo ay isa sa pinakamatapang at pinakamatalinong bagay na magagawa mo!", "Ang pagbabahagi ng damdamin sa isang kaibigan ay talagang nagpapaliit sa damdamin! 🧠"],
      ["Iguhit ang Damdamin Mo!", "Kung hindi mo mahanap ang tamang salita, iguhit kung ano ang nararamdaman mo! Magandang paraan ang sining para ibahagi ang malalaking damdamin.", "Gumagamit ng pagguhit ang mga doktor at guro para tulungan ang mga bata na ibahagi ang damdamin nila! 🖌️"],
      ["Mahal Ka!", "Anuman ang nararamdaman mo ngayon, may mga taong nagmamahal sa iyo nang sobra-sobra.", "Ang pakiramdam na mahal ka ay nagpapalusog sa katawan at utak mo. Tunay na gamot ang pagmamahal! ❤️"]],
    quiz:[
      ["Ano ang dapat mong gawin kapag malungkot ka?", ["Magtago sa ilalim ng kama", "Manakit ng iba", "Kausapin ang nakatatandang mahal mo", "Sumigaw nang walang tigil"]],
      ["Ano ang tumutulong para kumalma ang katawan mo kapag galit ka?", ["Magbasag ng gamit", "Huminga nang malalim 🧘", "Kumain ng maraming kendi", "Tumakbo palayo"]],
      ["Okay lang bang matakot?", ["Hindi, kailanman", "Mga sanggol lang ang natatakot", "Oo! Lahat ay natatakot 🦁", "Sa gabi lang"]],
      ["Ano ang tawag sa parang kumukulo at hindi mapakaling pakiramdam?", ["Malungkot", "Galit", "Inaantok", "😊 Excited"]],
      ["Ano ang magandang paraan para ibahagi ang damdaming walang salita?", ["Balewalain ito", "Sumigaw nang malakas", "🎨 Gumuhit ng larawan", "Matulog"]],
      ["Ano ang ibig sabihin ng pakiramdam na IPINAGMAMALAKI?", ["Gutom ka", "Takot ka", "Nagsikap ka at nagawa mo nang mahusay 😎", "Gusto mong umiyak"]],
      ["Ano ang dapat mong gawin kapag SOBRANG laki ng damdamin?", ["Ilihim ito", "Humingi ng tulong sa nakatatanda 🫶", "Magkunwaring wala ito", "Kumain ng kendi"]],
      ["Gaano katagal ang damdamin?", ["Hindi nagbabago ang damdamin", "Isang linggo eksakto ang damdamin", "Habambuhay ang damdamin", "Nagbabago ang damdamin, parang ulap 🌈"]],
      ["Ano ang nagagawa ng pag-uusap tungkol sa damdamin mo?", ["Pinahihina ka", "Pinalalaki ang damdamin", "Napakatapang at matalino ito 💪", "Bawal ito"]],
      ["Ano ang tawag sa mainit at komportableng pakiramdam na ligtas ka?", ["Galit", "Nag-aalala", "😨 Takot", "🥰 Minamahal"]]]},
    dental: { label:"Malusog na Ngipin", desc:"Panatilihing maliwanag at malusog ang ngiti mo!",
    facts:[
      ["Magsipilyo Dalawang Beses sa Isang Araw!", "Magsipilyo tuwing umaga pagkagising at tuwing gabi bago matulog. Dalawang beses sa isang araw!", "Ang pagsisipilyo nang 2 minuto ay kasinghaba ng paborito mong maikling kanta! 🎵"],
      ["Lihim na Sandata ang Floss!", "Nililinis ng floss ang pagitan ng ngipin mo kung saan hindi abot ng toothbrush. Gustong magtago ng mikrobyo roon!", "Ang pag-floss ay parang maliit na yakap sa pagitan ng mga ngipin mo! 🤗"],
      ["Nagdudulot ng Sira ang Asukal!", "GUSTONG-GUSTO ng maliliit na mikrobyo sa bibig mo ang asukal. Kinakain nila ito at gumagawa sila ng butas sa ngipin mo na tinatawag na cavity!", "Lalong masama sa ngipin mo ang maasim na kendi! 😮"],
      ["Bumisita sa Dentista!", "Ang pagpunta sa dentista ay parang check-up ng ngiti mo! Sinisiguro nila na masaya at malusog ang ngipin mo.", "Gumagamit ang dentista ng maliit na salamin para silipin ang likod ng ngipin mo! 🔍"],
      ["Tubig Pagkatapos Kumain!", "Ang pag-inom ng tubig pagkatapos kumain ay naghuhugas ng asukal at tira-tirang pagkain para hindi masira ang ngipin mo!", "Tubig lang ang inuming 100% ligtas para sa ngipin mo! 💙"],
      ["Napakatigas ng Ngipin!", "Ang ngipin mo ang pinakamatigas na bahagi ng buong katawan mo, mas matigas pa sa buto mo!", "Napakatigas ng makintab na labas ng ngipin mo! 💎"],
      ["Mahalaga ang Gatas na Ngipin!", "Ang gatas na ngipin mo ang nagbabantay sa espasyo para sa mas malalaking ngipin ng matanda. Napakahalaga nila!", "Nagsisimulang tumubo ang ngipin ng matanda sa edad na mga 6, at kailangan itong tumagal habambuhay! 🌱"],
      ["Pinoprotektahan ng Gatas ang Ngipin!", "Ang gatas, keso, at yogurt ay tumutulong na patibayin ang ngipin mo!", "Ang keso ay parang kalasag para sa ngipin mo! 🧀"],
      ["Naglilinis ng Ngipin ang Malutong na Meryenda!", "Ang malulutong na pagkain tulad ng mansanas at karot ay kumukuskos sa ibabaw ng ngipin mo habang kinakain mo sila!", "Tinatawag ang mansanas na toothbrush ng kalikasan! 🪥"],
      ["Pinakamahalaga ang Pagsisipilyo sa Gabi!", "Lalong mahalaga ang pagsisipilyo bago matulog dahil mas kaunti ang laway sa gabi at nagiging komportable ang mikrobyo!", "Mas kaunti ang laway mo habang tulog ka, kaya pinoprotektahan ka ng pagsisipilyo bago matulog buong gabi! 😴"],
      ["Magsipilyo nang Dalawang Minuto!", "Karamihan sa tao ay masyadong mabilis magsipilyo! Magbilang hanggang 120 o magpatugtog ng kanta para sigurado kang sapat ang tagal.", "Karamihan sa bata ay 45 segundo lang nagsisipilyo. Buong 2 minuto ang gusto ng dentista! ⏰"],
      ["Sipilyuhin ang Bawat Bahagi!", "Huwag kalimutan ang harap, likod, at ibabaw ng bawat ngipin, at sipilyuhin din ang dila mo para mabango ang hininga!", "May mikrobyo rin ang dila mo. Sipilyuhin din ito nang kaunti! 👅"],
      ["Pinoprotektahan ng Mouth Guard ang Ngipin!", "Kapag naglalaro ka ng sports, pinoprotektahan ng mouth guard ang ngipin mo mula sa mga bangga, pagkahulog, at aksidente!", "Ang mouth guard ay parang helmet para sa ngipin mo! ⚽"],
      ["Isang Malusog na Ngiti!", "Kapag inaalagaan mo ang ngipin mo, kumikinang ang ngiti mo at masaya ka sa sarili mo!", "Ang ngiti ay isa sa mga unang napapansin ng tao sa iyo. Pakinangin mo ito! 🌟"],
      ["Linisin ang Toothbrush Mo!", "Banlawan ng tubig ang toothbrush mo pagkagamit at hayaan itong matuyo sa hangin!", "Gusto ng mikrobyo ang basang lugar, kaya hayaang matuyo ang toothbrush mo! 🦠"]],
    quiz:[
      ["Gaano katagal ka dapat magsipilyo?", ["2 segundo", "Magsipilyo nang napakabilis", "Buong 2 minuto ⏰", "Tuwing weekend lang"]],
      ["Ano ang tawag sa mga butas sa ngipin mo?", ["Pekas", "🦷 Cavity", "Biloy", "Bula"]],
      ["Ilang beses sa isang araw ka dapat magsipilyo?", ["Hindi kailanman", "Isang beses sa isang linggo", "Dalawang beses, umaga at gabi ✌️", "Dalawampung beses"]],
      ["Ano ang 100% ligtas na inumin para sa ngipin mo?", ["🧃 Juice", "🥤 Soda", "🍵 Tsaa", "💧 Tubig"]],
      ["Ano ang gustong kainin ng mikrobyo na nagdudulot ng cavity?", ["🥦 Broccoli", "💧 Tubig", "🍬 Asukal", "🥕 Karot"]],
      ["Anong pagkain ang tumutulong na patibayin ang ngipin mo?", ["🍭 Lollipop", "🧁 Cupcake", "🥛 Gatas at dairy", "🍟 French fries"]],
      ["Kailan ang pinakamahalagang oras para magsipilyo?", ["Pagkatapos ng tanghalian", "Bago mag-almusal", "Sa tanghaling tapat", "🌙 Bago matulog"]],
      ["Ano ang ginagawa ng dentista kapag bumisita ka?", ["Ginugupitan ka ng buhok", "Sinisiguro na masaya at malusog ang ngipin mo 🦷", "Binibigyan ka ng kendi", "Sinusukat kung gaano ka katangkad"]],
      ["Anong meryenda ang parang natural na toothbrush?", ["🍫 Tsokolate", "🍭 Kendi", "🍎 Mansanas", "🍕 Pizza"]],
      ["Bakit dapat kang magsuot ng mouth guard sa sports?", ["Mukhang astig", "Para bumilis ang takbo", "Para protektahan ang ngipin mo 🛡️", "Pinipilit ka ng dentista"]]]},
    fitness: { label:"Gumalaw at Maglaro", desc:"Igalaw ang katawan mo at maging malakas!",
    facts:[
      ["Pinalalakas Ka ng Ehersisyo!", "Ang pagtakbo, pagtalon, pagsayaw, at paglalaro ay nagpapalaki sa kalamnan mo at nagpapalakas sa puso mo!", "Lumalakas ang kalamnan mo tuwing ginagamit mo ito, parang nagcha-charge ng baterya! ⚡"],
      ["Tumutulong ang Ehersisyo sa Utak Mo!", "Ang paggalaw ng katawan ay tumutulong sa utak mo na gumana nang mas mahusay! Magaling sa paaralan ang mga batang madalas maglaro at gumalaw.", "Ang paggalaw ng katawan ay makatutulong para sumaya ka! 😊"],
      ["Gumalaw nang 60 Minuto!", "Dapat aktibo ang mga bata nang hindi bababa sa 60 minuto araw-araw! Kasama na rito ang paglalaro sa labas!", "Ang habulan, pagbibisikleta, at pagsayaw ay LAHAT ehersisyo! 🚴"],
      ["Mag-unat Pagkatapos Maglaro!", "Pagkatapos tumakbo at tumalon, ang pag-uunat ay pumipigil sa kalamnan mo na manakit at manigas.", "Lumalaki at lumalakas talaga ang kalamnan mo habang natutulog ka! 😴"],
      ["Isang Malakas na Puso!", "Ang pagtakbo at pagtalon ay nagpapalakas sa puso mo para mas madali nitong magawa ang pagbomba!", "Ang malakas na puso ay masayang puso. Alagaan mo ito! 💓"],
      ["Matibay na Buto!", "Ang pagtakbo, pagtalon, at paglukso ay tumutulong sa buto mo na lumaki at tumibay!", "Ang mga aktibong bata ay lumalaking may mas matibay na buto na poprotekta sa kanila habambuhay! 🦴"],
      ["Mas Mahimbing na Tulog!", "Ang mga batang tumatakbo at naglalaro sa araw ay mas mabilis makatulog at mas mahimbing ang tulog sa gabi!", "Ang masiglang paglalaro sa araw ang pinakamagandang sikreto para sa mahimbing na tulog! 🌙"],
      ["Masaya ang Gumalaw!", "Kapag gumagalaw at naglalaro ka, tinutulungan ka ng utak mo na maging masaya at kalmado!", "Kahit 10 minutong paglalakad lang ay puwedeng magpagaan ng pakiramdam mo nang ilang oras! ⏰"],
      ["Pinananatili Kang Malambot ng Pag-uunat!", "Ang pag-uunat ay nagpapanatiling malambot at madaling ibaluktot ang katawan mo para hindi ka masaktan!", "Mas bihirang masaktan ang katawang madaling ibaluktot. Mag-unat araw-araw! 🧘"],
      ["Kahanga-hanga ang Paglangoy!", "Halos lahat ng kalamnan sa buong katawan mo ay gumagana nang sabay-sabay kapag lumalangoy. Super sport ito!", "Lumangoy lang kapag may nakatatandang nagbabantay! 🌊"],
      ["Masaya ang Team Sports!", "Ang paglalaro sa isang team ay nagtuturo sa iyo kung paano magtulungan, mag-cheer para sa kaibigan, at maging mabuting manlalaro!", "Mas madaling magkaroon ng kaibigan ang mga batang naglalaro ng team sports! 🏆"],
      ["Pagbibisikleta!", "Ang pagbibisikleta ay nagpapalakas ng binti, tumutulong sa balanse, at napakasayang ehersisyo para sa puso mo!", "Laging magsuot ng helmet kapag nagbibisikleta! 🚵"],
      ["Uminom ng Tubig Habang Naglalaro!", "Kapag tumatakbo at naglalaro ka, pinagpapawisan ang katawan mo. Uminom ng tubig para manatiling presko at malakas!", "Maraming tubig ang puwedeng mawala sa iyo kapag pinagpapawisan ka. Patuloy na uminom! 💦"],
      ["Maglaro sa Labas!", "Lalong mabuti para sa iyo ang paglalaro sa labas. Ang sariwang hangin, sikat ng araw, at mga halaman ay nagpapagaan ng pakiramdam mo!", "Kahit 5 minutong paglalaro sa kalikasan ay puwedeng magpasaya sa iyo! 🌳"],
      ["Mag-ehersisyo Kasama ang mga Kaibigan!", "Mas masaya ang paglalaro at pag-eehersisyo kasama ang mga kaibigan, at mas tumatagal ka dahil nag-eenjoy ka!", "Mas tumatagal mag-ehersisyo ang mga tao kapag may kasamang kaibigan. Maglaro nang magkasama! 🤝"]],
    quiz:[
      ["Gaano katagal dapat aktibo ang mga bata araw-araw?", ["5 minuto", "10 minuto", "60 minuto ⏰", "Buong araw at gabi"]],
      ["Ano ang nagagawa ng ehersisyo sa utak mo?", ["Pinapatay ito", "Pinaliliit ito", "Tumutulong itong gumana nang mas mahusay at mas masaya 🧠", "Inaantok ito"]],
      ["Ano ang dapat mong gawin pagkatapos tumakbo at tumalon?", ["Kumain ng maraming kendi", "🧘 Iunat ang kalamnan mo", "Manood ng TV nang ilang oras", "Huwag maghapunan"]],
      ["Ano ang nagagawa ng ehersisyo sa puso mo?", ["Pinahihina ito", "Pinaliliit ito", "Walang epekto", "Pinalalakas ito 💪"]],
      ["Bakit dapat kang uminom ng tubig habang naglalaro?", ["Para tumaba", "Para mapalitan ang tubig na nawawala kapag pinagpapawisan ka 💧", "Para bumagal", "Para humirap ang ehersisyo"]],
      ["Ano ang naitutulong ng pagtakbo at pagtalon sa BUTO mo?", ["Lumiliit", "Walang pagbabago", "Lumalambot", "Lumalaki at tumitibay 🦴"]],
      ["Aling sport ang gumagamit ng halos lahat ng kalamnan nang sabay-sabay?", ["♟️ Chess", "🏊 Paglangoy", "📚 Pagbabasa", "😴 Pag-idlip"]],
      ["Ano ang nangyayari kapag madalas kang mag-ehersisyo sa araw?", ["Hindi ka makatulog", "Mas mahimbing ang tulog mo sa gabi 😴", "Lumiliit ka", "Nagagalit ka"]],
      ["Ano ang pakiramdam mo kapag ginagalaw mo ang katawan mo?", ["Pagod", "Gutom", "Masaya at kalmado 😊", "Galit"]],
      ["Alin ang MAS MABUTI: kaunting ehersisyo araw-araw O MARAMI isang beses sa isang linggo?", ["Marami isang beses sa isang linggo", "Kaunti araw-araw 🌟", "Pareho lang sila", "Walang epektibo"]]]},
    sleep: { label:"Tulog at Pahinga", desc:"Tinutulungan ng tulog ang katawan at utak mo na lumaki!",
    facts:[
      ["Napakahalaga ng Tulog!", "Kapag natutulog ka, lumalaki ang katawan mo, nagpapahinga ang utak mo, at naghahanda ka para sa bagong araw!", "Karamihan ng paglaki ay nangyayari sa gabi habang tulog ka. Ang tulog ay parang mahiwagang gamot sa paglaki! 🧪"],
      ["Gaano Katagal Ka Dapat Matulog?", "Ang mga batang kasing-edad mo ay kailangan ng mga 10 hanggang 12 oras na tulog gabi-gabi para maging pinakamaganda ang pakiramdam!", "Ibig sabihin, halos kalahati ng buong araw mo ay dapat tulog ka! Wow! 😲"],
      ["Tumutulong ang Tulog sa Pag-aaral!", "Habang tulog ka, sine-save ng utak mo ang lahat ng natutunan mo sa araw na iyon, parang computer na nagse-save ng file!", "Mas naaalala ng mga batang mahimbing ang tulog ang mga aralin sa paaralan kinabukasan! 📚"],
      ["Pinasasaya Ka ng Tulog!", "Kapag sapat ang tulog mo, mas masaya ka, mas kalmado, at handang makipaglaro sa mga kaibigan mo!", "Mas nahihirapang maging masaya ang pagod na utak. Ang tulog ay pampasaya! 🌟"],
      ["Lumalaban sa Mikrobyo ang Tulog!", "Habang nagpapahinga ka, pinalalakas ng katawan mo ang panlaban nito sa mikrobyo. Ang tulog ang kalasag mo!", "Mas bihirang magkasakit ang mga batang mahimbing matulog kaysa sa mga kulang sa tulog! 🛡️"],
      ["Lumalaki Ka Habang Tulog!", "Malaking bahagi ng paglaki ng katawan mo ay nangyayari habang mahimbing ang tulog mo!", "Lumalaki ka habang nananaginip. Ang tulog ang lihim na sangkap! 💫"],
      ["Screen Bago Matulog!", "Nililinlang ng mga screen tulad ng tablet at TV ang utak mo na araw pa! Patayin ang mga ito 1 oras bago matulog.", "Sinasabi ng ilaw mula sa screen sa utak mo na GUMISING. Hindi ito nakatutulong sa oras ng pagtulog! 💡"],
      ["Nakatutulong ang Malamig na Kuwarto!", "Pinakamahimbing ang tulog ng katawan mo kapag medyo malamig ang kuwarto, parang komportableng kuweba! Hindi masyadong mainit, hindi masyadong malamig.", "Lumalamig nang kaunti ang katawan mo kapag nakakatulog ka! ❄️"],
      ["Nakatutulong ang Routine Bago Matulog!", "Ang paggawa ng parehong kalmadong bagay gabi-gabi, tulad ng pagbabasa o paliligo, ay nagsasabi sa utak mo na oras na para matulog!", "Ang routine ay parang oyayi para sa utak mo! 🎵"],
      ["Ano ang Panaginip?", "Nangyayari ang panaginip kapag abala ang utak mo sa pag-aayos ng lahat ng nangyari sa araw mo!", "Kailangan ding maglinis ng utak mo. Ang panaginip ay parang paglilinis ng bahay para sa utak! 🧹"],
      ["Normal ang Paghikab!", "Ang paghikab ay paraan ng katawan mo para sabihing: uy, inaantok na ako!", "Nakakahawa ang paghikab. Kapag may nakita kang humihikab, gusto mo ring humikab! 🫁"],
      ["Para sa Pagtulog ang Kama Mo!", "Kapag ginagamit mo lang ang kama para matulog, natututo ang utak mo na kama ay oras ng tulog! Napakagandang ugali ito.", "Laging natututo ng pattern ang utak mo, pati mga pattern sa oras ng pagtulog! 🧠"],
      ["Nakatutulong ang Katahimikan!", "Ang malalakas na ingay ay puwedeng gumising sa natutulog mong utak. Ang tahimik at madilim na kuwarto ang perpektong kuweba ng tulog!", "Mas mahimbing matulog ang ilang bata kapag may kaunting mahinang tunog, tulad ng ulan o malambot na musika! 🌧️"],
      ["Maganda Rin ang Pag-idlip!", "Ang maiikling idlip sa araw ay makatutulong sa mas batang mga bata na sumigla at maging handang maglaro at matuto ulit!", "Kahit ang ilang matatanda ay umiidlip para sumigla ulit! 🎨"],
      ["Gumising sa Parehong Oras!", "Ang pagtulog AT paggising sa parehong oras araw-araw ay nagpapanatiling masaya at malusog sa orasan ng katawan mo!", "May sariling orasan sa loob ang katawan mo, at gustong-gusto nito ng routine! ⏰"]],
    quiz:[
      ["Gaano karaming tulog ang kailangan ng mga batang kasing-edad mo gabi-gabi?", ["3 hanggang 4 na oras", "5 hanggang 6 na oras", "10 hanggang 12 oras 😴", "20 oras"]],
      ["Ano ang ginagawa ng utak mo sa mga alaala habang tulog ka?", ["Binubura lahat", "Sine-save at inaayos 🧠", "Walang ginagawa", "Pinalalaki"]],
      ["Ano ang dapat mong patayin 1 oras bago matulog?", ["Ang imahinasyon mo", "📺 Screen at tablet", "Ang ilaw sa gabi mo", "Ang araw"]],
      ["Anong klase ng kuwarto ang pinakamaganda para sa pagtulog?", ["Mainit at maingay", "Napakaliwanag", "Medyo malamig at tahimik 🌙", "Sa labas sa lamig"]],
      ["Bakit mahalaga ang tulog sa paglaki?", ["Lumalaki ka sa pagkain lang", "Sa paaralan lang nangyayari ang paglaki", "Malaking bahagi ng paglaki mo ay nangyayari habang tulog ka 🌟", "Tuwing tag-init lang lumalaki"]],
      ["Ano ang ginagawa ng panaginip?", ["Laging nakakatakot", "Tinutulungan ang utak mo na ayusin ang nangyari sa araw mo 💤", "Binibigyan ka ng superpowers", "Ibig sabihin may sakit ka"]],
      ["Ano ang ROUTINE bago matulog?", ["Pagkain ng kendi bago matulog", "Paggawa ng parehong kalmadong bagay gabi-gabi", "Pagpupuyat hangga't kaya", "Panonood ng TV hanggang makatulog"]],
      ["Paano tumutulong ang tulog sa paglaban sa mikrobyo?", ["Walang naitutulong", "Pinahihina ka ng tulog", "Gumagawa ang katawan mo ng panlaban sa mikrobyo habang tulog ka 🛡️", "Natutulog din ang mikrobyo"]],
      ["Bakit masungit ang mga batang pagod?", ["Sobra ang kinain nila", "Mas nahihirapang maging masaya ang pagod na utak 😊", "Nagkukunwari lang sila", "Walang kinalaman ang tulog sa pagkasungit"]],
      ["Kailan ang PINAKAMAGANDANG oras para matulog?", ["Kahit anong oras", "Pinakahuling oras na kaya", "Sa parehong oras gabi-gabi ⏰", "Kapag pagod na pagod ka lang"]]]},
    habits: { label:"Mabubuting Ugali", desc:"Malaki ang epekto ng maliliit na ugali!",
    facts:[
      ["Simulan nang Tama ang Araw!", "Ang paggising sa parehong oras araw-araw ay tumutulong sa katawan mo na malaman kung kailan gigising at kailan matutulog!", "May sariling alarm clock sa loob ng katawan mo! ⏰"],
      ["Uminom Agad ng Tubig!", "Pagkatapos matulog buong gabi, nauuhaw ang katawan mo! Ang pag-inom ng tubig pagkagising ay gigising sa iyo agad!", "Nawawalan ka ng tubig kahit sa paghinga lang sa gabi. Tubig ang pinakamagandang inumin paggising! 💧"],
      ["Magbasa Araw-araw!", "Ang pagbabasa kahit 15 minuto lang araw-araw ay nagpapalakas ng utak mo at nagpapalawak ng imahinasyon mo!", "Libo-libong mas maraming salita ang alam ng mga batang nagbabasa araw-araw! 🌟"],
      ["Iligpit ang Iyong Lugar!", "Ang maayos na kuwarto at mesa ay tumutulong sa utak mo na maging kalmado at mas madaling mag-focus at matuto!", "Kapag maayos ang kuwarto mo, madaling hanapin ang mga laruan mo! 🧠"],
      ["Magpasalamat!", "Ang pagsasabi ng salamat at pagiging mapagpasalamat ay talagang nagpapasaya at nagpapalusog sa IYO araw-araw!", "Ang pagsasabi ng salamat ay nagpapangiti rin sa ibang tao! 😊"],
      ["Magpahinga mula sa Screen!", "Ang pagpapahinga sa mata mula sa screen bawat oras ay nagpapanatiling malusog sa mata mo at tumutulong sa utak mo na mag-recharge!", "Tumingin sa labas ng bintana sandali para ipahinga ang mata mo! 👁️"],
      ["Maglaan ng Oras sa Labas!", "Ang sariwang hangin at kalikasan ay tumutulong sa utak mo na kumalma, nagpapaganda ng mood mo, at nagpapanatiling maganda ang pakiramdam mo!", "Kahit 5 minutong paglalaro sa kalikasan ay puwedeng magpasaya sa iyo! 🌳"],
      ["Maging Mabait Araw-araw!", "Ang paggawa ng mabuti para sa iba, tulad ng pagbabahagi o pagtulong, ay nagpapagaan din ng pakiramdam MO!", "Masarap sa pakiramdam ang pagiging mabait, para sa iyo AT sa mga kaibigan mo! 💛"],
      ["Maging Malikhain!", "Ang pagguhit, pagbuo, pagkanta, o pagsayaw araw-araw ay nagpapatalas sa utak mo at nagpapalusog sa damdamin mo!", "Ang paggawa ng sining ay tumutulong sa utak mo na mag-isip sa bagong paraan! 🌈"],
      ["Kausapin ang Taong Pinagkakatiwalaan Mo!", "Ang pagkukuwento ng araw mo, ang magaganda AT mahihirap na bahagi, sa isang nakatatandang mahal mo ay naglalapit sa inyo sa isa't isa!", "Ang pagkukuwento tungkol sa araw mo ay tumutulong para maalala mo ito! 🧠"],
      ["Magsipilyo Bago Matulog!", "Ang pagsisipilyo gabi-gabi bago matulog ay isa sa pinakamahalagang ugali na puwede mong magkaroon!", "Mas mahalaga ang pagsisipilyo sa gabi kaysa sa umaga dahil gustong magtrabaho ng mikrobyo habang tulog ka! 🌙"],
      ["Magpakalma Bago Matulog!", "Ang paggawa ng kalmadong bagay bago matulog, tulad ng pagbabasa o pagguhit, ay nagsasabi sa utak mo na malapit na ang oras ng tulog!", "Mas mabilis makatulog at mas mahimbing ang tulog ng mga batang may kalmadong routine bago matulog! zzz 😴"],
      ["Kumain sa Mesa!", "Ang pag-upo para kumain nang walang screen ay tumutulong sa tiyan mo na malaman kung gaano karaming pagkain ang kailangan nito, at mas masaya ang kainan!", "Mas malusog at mas masaya ang mga pamilyang sabay-sabay kumain! 🍽️"],
      ["Gumalaw Nang Kaunti Bawat Oras!", "Ang pagtayo at paggalaw bawat oras ay nagpapadaloy ng dugo mo at nagpapasariwa ng utak mo!", "Ang sobrang tagal na pag-upo ay puwedeng magpahirap sa pakikinig. Nakatutulong ang paggalaw! ⚡"],
      ["Parehong Oras ng Pagtulog Gabi-gabi!", "Ang pagtulog sa parehong oras gabi-gabi ay nagpapanatiling malusog sa orasan ng katawan mo at nagpapadali sa umaga!", "Hindi gaanong pagod at mas masaya sa araw ang mga batang may regular na oras ng pagtulog! ⭐"]],
    quiz:[
      ["Ano ang magandang inumin paggising sa umaga?", ["🧃 Juice", "🥤 Soda", "💧 Tubig", "☕ Kape"]],
      ["Gaano kadalas ka dapat magpahinga mula sa screen?", ["Hindi kailanman", "Tuwing weekend lang", "Bawat oras 👁️", "Isang beses sa isang araw"]],
      ["Ano ang pakiramdam MO kapag mabait ka sa iba?", ["Malungkot", "Pagod", "Masaya at magaan ang loob 💛", "Gutom"]],
      ["Ilang minuto ng pagbabasa araw-araw ang nagpapalakas ng utak mo?", ["0 minuto", "15 minuto lang! 📚", "5 oras", "Sa paaralan lang"]],
      ["Ano ang naitutulong ng pagtulog sa parehong oras gabi-gabi?", ["Pinahihirap ang umaga", "Nananatiling malusog ang orasan ng katawan mo ⭐", "Mas madalas kang managinip", "Walang epekto"]],
      ["Ano ang nagagawa ng paglalaan ng oras sa kalikasan?", ["Nilalamig ka", "Gumaganda ang mood mo at kumakalma ang utak mo 🌿", "Napapagod ka", "Para lang sa mga hayop"]],
      ["Bakit dapat mong iligpit ang iyong lugar?", ["Para lang matuwa ang matatanda", "Walang epekto", "Tumutulong sa utak mo na maging kalmado at naka-focus 🧠", "Mas mahirap maghanap ng gamit"]],
      ["Ano ang nagagawa ng pagsasabi ng salamat?", ["Walang espesyal", "Mas sumasaya at lumulusog ka 🙏", "Iba lang ang natutulungan", "Nagmumukha kang mahina"]],
      ["Kailan ka dapat magsipilyo?", ["Sa umaga lang", "Kapag parang marumi lang", "Tuwing umaga AT gabi 🦷", "Isang beses sa isang linggo"]],
      ["Ano ang nagagawa ng paggalaw bawat oras para sa utak mo?", ["Pinapagod ito", "Walang epekto", "Tumutulong sa iyo na makinig at mag-focus ⚡", "Nahihilo ka"]]]}
  },
  es: {
    body: { label:"Mi Cuerpo", desc:"¡Aprende sobre tu increíble cuerpo!",
    facts:[
      ["Tu Corazón", "Tu corazón es un músculo que bombea sangre por todo tu cuerpo. ¡Hace pum-pum todo el día y toda la noche!", "Pon tu mano en tu pecho. ¿Lo sientes? ¡Es tu corazón diciendo hola! 👋"],
      ["Tus Pulmones", "Tienes dos pulmones dentro de tu pecho. ¡Cuando respiras, se inflan como globos!", "Respira lo más profundo que puedas. ¡Tus pulmones son increíbles globos! 💨"],
      ["Tu Cerebro", "Tu cerebro vive dentro de tu cabeza y le dice a todo tu cuerpo qué hacer. ¡Es como tu jefe!", "Tu cerebro nunca se duerme. ¡Hasta crea tus sueños por la noche! 🌙"],
      ["Tus Dientes", "Tus primeros dientes se llaman dientes de leche. ¡Cuando creces, salen dientes de adulto más fuertes!", "Cuenta tus dientes con la lengua. ¡La mayoría de los niños de kínder tienen 20! 😁"],
      ["Tus Huesos", "Los huesos sostienen tu cuerpo como un armazón. ¡Sin huesos serías tan blandito como una gelatina!", "Los bebés tienen más huesos que los adultos. ¡Algunos huesos se unen mientras creces! 🦴"],
      ["Tus Músculos", "¡Los músculos te ayudan a correr, saltar, abrazar y sonreír! Están por todo tu cuerpo, debajo de la piel.", "Sonreír usa músculos de tu cara. ¡Dale una gran sonrisa ahora! 😄"],
      ["Tus Ojos", "¡Tus ojos te dejan ver todos los colores y formas hermosas del mundo a tu alrededor!", "¡Tus ojos pueden ver millones de colores, incluso colores que no tienen nombre! 🌈"],
      ["Tus Oídos", "¡Tus oídos atrapan los sonidos para que puedas oír música, voces y ruidos chistosos!", "¡Tus oídos siguen oyendo aunque estés bien dormido! 🎵"],
      ["Tu Nariz", "¡Tu nariz te deja oler comida rica y flores, y te avisa si algo huele feo!", "¡Puedes oler galletas horneándose desde muy lejos! 🍪"],
      ["Tu Lengua", "¡Tu lengua te ayuda a saborear lo dulce, lo salado, lo ácido y la comida rica! También te ayuda a hablar.", "¡Tu lengua tiene puntitos que le cuentan a tu cerebro a qué sabe la comida! 😋"],
      ["Tu Sangre", "La sangre viaja por tu cuerpo y lleva comida y aire a cada parte de ti. ¡También combate los gérmenes!", "¡Tu sangre lleva el aire de tus pulmones a todo tu cuerpo! 🩸"],
      ["Tus Manos", "¡Tus manos pueden agarrar, apretar, dibujar, aplaudir, saludar y hacer muchas cosas increíbles cada día!", "¡Tus uñas crecen un poquito cada mes! 💅"],
      ["Tus Pies", "¡Tus pies te llevan a todas partes: corriendo, saltando, bailando y caminando de puntitas!", "¡Caminarás MUCHÍSIMOS kilómetros en tu vida, como darle la vuelta a toda la Tierra! 🌍"],
      ["Tu Piel", "¡Tu piel cubre todo tu cuerpo y mantiene seguro y protegido todo lo que tienes por dentro!", "¡Cuando te raspas, tu piel puede curarse sola! 🌟"],
      ["Tu Pancita", "¡Tu pancita (estómago) deshace la comida en pedacitos para que tu cuerpo la use como energía!", "¡Tu pancita hace ruidos cuando está vacía y tiene hambre! 🐛"]],
    quiz:[
      ["¿Qué hace pum-pum dentro de tu pecho?", ["🧠 Tu cerebro", "❤️ Tu corazón", "🦷 Un diente", "🦴 Un hueso"]],
      ["¿Qué usas para respirar?", ["🦷 Dientes", "🦴 Huesos", "🫁 Pulmones", "👅 Lengua"]],
      ["¿Quién es el jefe de todo tu cuerpo?", ["Tu pancita", "Tus pies", "Tus manos", "🧠 Tu cerebro"]],
      ["¿Qué sostiene tu cuerpo como un armazón?", ["🩸 Sangre", "🦴 Huesos", "👁️ Ojos", "💪 Músculos"]],
      ["¿Qué te ayuda a saborear la comida rica?", ["👂 Oídos", "👃 Nariz", "👁️ Ojos", "👅 Lengua"]],
      ["¿Qué cubre y protege todo tu cuerpo?", ["Tu pelo", "Tu piel", "Tus uñas", "Tus zapatos"]],
      ["¿Qué te ayudan a hacer los músculos?", ["Dormir todo el día", "Correr y saltar", "Saborear comida", "Ver colores"]],
      ["¿Qué hace ruidos cuando tienes hambre?", ["Tu corazón", "Tu cerebro", "Tu pancita", "Tus pulmones"]],
      ["¿Qué te ayudan a hacer tus ojos?", ["Oír sonidos", "Oler flores", "Ver colores", "Probar galletas"]],
      ["¿Qué lleva comida y aire a todas las partes de tu cuerpo?", ["🦴 Huesos", "💪 Músculos", "🩸 Sangre", "🦷 Dientes"]]]},
    food: { label:"Comer Sano", desc:"¡La comida te da energía para jugar y crecer!",
    facts:[
      ["¡Come tus Verduras!", "¡Las verduras como el brócoli y la zanahoria tienen poderes especiales que ayudan a tu cuerpo a crecer grande y fuerte!", "¡La zanahoria ayuda a mantener sanos tus ojos! 🥕👀"],
      ["¡Las Frutas Son Ricas!", "¡Frutas como la manzana, el plátano y la fresa le dan a tu cuerpo energía para correr y jugar todo el día!", "¡El plátano trae su propia envoltura, así que es una merienda fácil! 🍌😊"],
      ["¡Toma Agua!", "El agua ayuda a que cada parte de tu cuerpo funcione bien. ¡Tómala durante todo el día!", "Más de la mitad de tu cuerpo es agua. ¡Eres casi pura agua! 💧"],
      ["¡La Leche Fortalece los Huesos!", "¡La leche, el queso y el yogur ayudan a que tus huesos y dientes sean muy fuertes!", "¡Tomar leche ayuda a que tus huesos crezcan grandes y fuertes! 💪"],
      ["¡Huevos y Frijoles!", "Los huevos, los frijoles y el pollo ayudan a que crezcan tus músculos. ¡Son como pequeños constructores de tu cuerpo!", "¡Cada bocado de huevo o frijol ayuda a construir tus músculos! 🏋️"],
      ["¡El Pan Da Energía!", "¡El pan, el arroz y la pasta le dan a tu cuerpo el combustible que necesita para correr, saltar y jugar todo el día!", "¡El pan integral y el arroz integral te dan energía que dura mucho tiempo! 🔥"],
      ["¡Come el Arcoíris!", "Las frutas y verduras de diferentes colores le dan a tu cuerpo cosas diferentes. ¡Prueba todos los colores!", "¡Mientras más colores haya en tu plato, más cosas buenas recibe tu cuerpo! 🎨"],
      ["¡El Desayuno Es Muy Importante!", "Desayunar es como ponerle gasolina a un carro. ¡Tu cuerpo y tu cerebro necesitan combustible para empezar el día!", "¡Los niños que desayunan se sienten más felices y aprenden mejor en la escuela! 📚"],
      ["¡No Tanta Azúcar!", "Los dulces y las galletas saben rico, pero mucha azúcar puede dañar tus dientes y hacerte sentir cansado.", "El azúcar es un premio divertido, ¡pero solo un poquito a la vez! 😬"],
      ["¡Las Moras Son Especiales!", "¡Los arándanos, las fresas y las frambuesas son pequeños superalimentos que protegen tu cuerpo!", "¡A los arándanos a veces les dicen moras del cerebro porque te ayudan a pensar! 🔵"],
      ["¡La Comida Crujiente Es Divertida!", "¡Las frutas y verduras crujientes como la manzana y la zanahoria hasta ayudan a limpiar tus dientes mientras masticas!", "¡La manzana es como el cepillo de dientes de la naturaleza! 🪥"],
      ["¡El Pescado Es Comida para el Cerebro!", "¡Pescados como el salmón y el atún tienen algo especial que ayuda a tu cerebro a crecer sano!", "¡El salmón es rosado por la comida que come, igual que los flamencos! 🐠"],
      ["¡Las Naranjas Te Ayudan a Sanar!", "Las naranjas y los limones tienen vitamina C. ¡La vitamina C ayuda a sanar las heridas y te mantiene sano!", "¡La vitamina C también te ayuda a no enfermarte tanto! 🌟"],
      ["¡Los Frijoles Son Pequeños Superhéroes!", "¡Los frijoles son increíbles! Te ayudan a crecer fuerte y mantienen feliz tu pancita.", "¡Los frijoles fueron de los primeros alimentos que la gente cultivó en granjas, hace miles de años! 🌱"],
      ["¡Come Despacio!", "Comer despacio le da tiempo a tu pancita para avisarle a tu cerebro que ya estás lleno. ¡Sin prisa!", "¡Tu pancita tarda unos 20 minutos en avisarle a tu cerebro que ya estás lleno! ⏰"]],
    quiz:[
      ["¿Qué comida ayuda a mantener sanos tus ojos?", ["🍕 Pizza", "🍰 Pastel", "🥕 Zanahoria", "🍟 Papas fritas"]],
      ["¿Qué hace que tus huesos sean súper fuertes?", ["🍬 Dulces", "🥤 Refresco", "🥛 Leche", "🍟 Papitas"]],
      ["¿Qué debes tomar más cada día?", ["🧃 Jugo", "🥤 Refresco", "🍵 Té", "💧 Agua"]],
      ["¿Qué comida le da combustible a tu cerebro para empezar el día?", ["No hace falta comer", "🍽️ El desayuno", "El almuerzo", "La cena"]],
      ["¿De qué color son las comidas más buenas para tu cuerpo?", ["Solo blancas", "Solo cafés", "¡De muchos colores! 🌈", "Solo amarillas"]],
      ["¿Qué te ayudan a construir los huevos y los frijoles?", ["Pelo más largo", "💪 Músculos fuertes", "Mejor vista", "Orejas más grandes"]],
      ["¿Qué merienda es un pequeño superalimento para tu cerebro?", ["🍩 Dona", "🍟 Papas fritas", "🫐 Arándanos", "🍭 Paleta"]],
      ["¿Por qué debes comer despacio?", ["Para verte elegante", "Para que tu pancita le avise a tu cerebro que estás lleno", "Para que la comida sepa feo", "Para dormirte más rápido"]],
      ["¿Qué le dan el pan y la pasta a tu cuerpo?", ["Huesos más fuertes", "Mejor oído", "Energía para jugar", "Más estatura"]],
      ["¿Qué pasa cuando comes demasiada azúcar?", ["Te salen superpoderes", "Te pueden doler los dientes y te sientes cansado", "Creces más alto", "Corres más rápido"]]]},
    hygiene: { label:"Mantenerse Limpio", desc:"¡Lavarse aleja los gérmenes!",
    facts:[
      ["¡Lávate las Manos!", "Lavarte las manos con jabón evita que los gérmenes pequeñitos te enfermen. ¡Talla, talla, talla!", "Canta Feliz Cumpleaños DOS VECES mientras te lavas. ¡Ese es el tiempo justo! 🎵🎂"],
      ["¡Cepíllate los Dientes!", "¡Cepíllate los dientes en la mañana y en la noche para quitar los bichitos de azúcar que causan caries!", "Los bichitos de azúcar quieren comerse tus dientes, ¡pero tu cepillo los asusta! 🦷"],
      ["¡La Hora del Baño Es Importante!", "¡Bañarte quita toda la suciedad y los gérmenes que juntaste durante el día!", "Tu piel cubre todo tu cuerpo. ¡Mantenla limpia y feliz! 🛡️"],
      ["¡Estornuda en el Codo!", "Cuando estornudes o tosas, pon tu codo frente a tu cara, ¡como la capa de un superhéroe!", "¡Un estornudo puede lanzar gérmenes pequeñitos muy lejos! 💨"],
      ["¡Lávate el Pelo!", "¡Lavarte el pelo quita la suciedad y la grasa que se juntan en tu cabeza cuando juegas afuera!", "¡Tu pelo crece un poquito cada semana! 💇"],
      ["¡No Olvides tus Pies!", "¡Los pies pueden oler muy feo! Lávalos con jabón en el baño para que estén frescos y felices.", "Los pies sudan mucho. ¡Por eso los calcetines huelen feo! 😅"],
      ["¡Uñas Cortas y Limpias!", "¡Tener las uñas cortas significa que los gérmenes no se pueden esconder debajo ni llegar a tu boca!", "Las uñas crecen un poquito cada mes, ¡justo lo suficiente para cortarlas! ✋"],
      ["¡Usa Ropa Limpia!", "¡La ropa limpia cada día te hace oler rico y sentirte bien! La ropa sucia puede esparcir gérmenes.", "¡Ponerte ropa limpia es como empezar el día de nuevo! 🧺"],
      ["¡Usa un Pañuelo!", "Cuando te gotee la nariz, usa un pañuelo desechable y tíralo. ¡No uses tu mano ni tu manga!", "¡Un solo estornudo puede esparcir MUCHÍSIMAS gotitas con gérmenes en el aire! 💦"],
      ["¡El Jabón Es Genial!", "El jabón tiene un poder especial: ¡rompe los gérmenes y los manda por el desagüe!", "¡El jabón lo inventó gente muy lista hace miles y miles de años! 🧙"],
      ["¡Mantén tu Espacio Ordenado!", "Recoger tu cuarto significa menos polvo y suciedad, ¡y menos cosas que te hagan estornudar!", "¡Un cuarto ordenado te ayuda a dormir mejor y sentirte más tranquilo! 🌙"],
      ["¡Dormir Ayuda a Combatir Gérmenes!", "Cuando duermes, tu cuerpo trabaja muy duro para combatir los gérmenes y ayudarte a sanar. ¡Descansar es medicina!", "¡Los niños que duermen lo suficiente se enferman mucho menos! 😴"],
      ["¡Los Gérmenes Son Invisibles!", "¡No puedes ver los gérmenes, pero están en todas partes! Lavarte las manos es tu mejor superpoder contra ellos.", "Los teléfonos y las tabletas juntan muchos gérmenes. ¡Lávate las manos seguido! 📱"],
      ["¡El Aire Fresco Es Genial!", "¡Salir a tomar aire fresco y abrir las ventanas ayuda a mantener limpio y sano el aire de tu casa!", "¡La luz del sol de verdad ayuda a matar algunos gérmenes afuera! ☀️"],
      ["¡Cepíllate Dos Minutos!", "Cepillarte dos minutos completos asegura que limpies todos tus dientes: ¡de frente, atrás y a los lados!", "¡Puedes poner una canción mientras te cepillas para asegurarte de hacerlo el tiempo suficiente! 🎶"]],
    quiz:[
      ["¿Cuánto tiempo debes lavarte las manos?", ["Súper rápido 🏃", "Un segundo", "Lo que dura cantar Feliz Cumpleaños DOS VECES", "Todo el día"]],
      ["¿Cuántas veces al día te cepillas los dientes?", ["Nunca 🙈", "Una vez", "Dos veces ✌️", "Diez veces"]],
      ["¿Dónde debes estornudar?", ["Sobre tu amigo", "Al aire", "En tus manos", "En tu codo 💪"]],
      ["¿Qué les hace el jabón a los gérmenes?", ["Los hace más grandes", "Los hace enojar", "Los rompe y se los lleva", "Los convierte en mascotas"]],
      ["¿Por qué nos bañamos?", ["Solo por diversión", "Para quitar la suciedad y los gérmenes", "Para mojar la ropa", "Solo para refrescarnos"]],
      ["¿Qué debes usar cuando te gotea la nariz?", ["Tu manga", "Tu mano", "Un pañuelo 🧻", "Tu camisa"]],
      ["¿Por qué debes usar ropa limpia?", ["Solo para verte elegante", "Para alejar los gérmenes y oler rico", "La ropa no importa", "Para tener ropa que lavar"]],
      ["¿Qué ayuda a tu cuerpo a combatir gérmenes mientras duermes?", ["No pasa nada", "Tu cuerpo trabaja muy duro combatiendo gérmenes", "Te haces pequeño", "Los gérmenes crecen"]],
      ["¿Por qué debes tener las uñas cortas?", ["Las uñas largas son más seguras", "Las uñas cortas se ven más bonitas", "Los gérmenes no se esconden bajo las uñas cortas", "Las uñas cortas crecen más lento"]],
      ["¿Cuál es tu mejor superpoder contra los gérmenes invisibles?", ["Correr rápido", "Esconderte", "🙌 Lavarte las manos", "Comer dulces"]]]},
    feelings: { label:"Mis Sentimientos", desc:"Todos los sentimientos están bien. ¡Hablemos de ellos!",
    facts:[
      ["¡Feliz!", "La felicidad es ese sentimiento cálido y soleado cuando pasa algo bueno, ¡como recibir un abrazo o jugar con un amigo!", "¡Sonreír hace que tu cerebro se sienta TODAVÍA más feliz! Pruébalo ahora 😊"],
      ["Triste", "Todos nos sentimos tristes a veces. Cuando estés triste, ayuda hablar con un adulto al que quieres y en quien confías.", "Llorar es sano. ¡Las lágrimas ayudan a tu cuerpo a sacar los sentimientos grandes! 💧"],
      ["Enojado", "¡Sentirse enojado es normal! Cuando estés enojado, intenta respirar profundo 3 veces. ¡De verdad funciona!", "¡Respirar lento y profundo le manda un mensaje de calma directo a tu cerebro! 🧘"],
      ["Asustado", "Todos sentimos miedo a veces, ¡hasta los adultos! Habla con alguien en quien confías y no te sentirás solo.", "Ser valiente significa hacer algo aunque SÍ tengas miedo. ¡Ese es el verdadero significado! 🦁"],
      ["Avergonzado", "La vergüenza es ese sentimiento caliente e incómodo cuando pasa algo chistoso y todos te miran. Todos la sienten, ¡y se pasa rápido!", "Hasta los adultos más valientes sienten vergüenza. ¡Es completamente normal! 😅"],
      ["Frustrado", "Estar frustrado significa que algo se siente muy difícil. ¡Está bien! Toma un descanso, respira y vuelve a intentarlo.", "Muchas cosas geniales se hacen después de MUCHOS intentos. ¡Sigue intentando! 💡"],
      ["¡Emocionado!", "La emoción es ese sentimiento burbujeante de no poder quedarte quieto antes de que pase algo muy divertido.", "¡Tu corazón late un poquito más rápido cuando estás emocionado! ⚡"],
      ["¡Orgulloso!", "El orgullo es ese sentimiento maravilloso después de esforzarte y hacer algo genial. ¡Te lo ganaste!", "¡Sentirte orgulloso le dice a tu cerebro que siga probando cosas nuevas! 🌟"],
      ["Querido", "El amor te hace sentir seguro, calientito y cómodo por dentro. Puedes sentir amor por tu familia, tus amigos y tus mascotas.", "¡Un abrazo grande te puede ayudar a sentirte tranquilo y feliz! 🤗"],
      ["Preocupado", "Preocuparse significa que estás pensando en algo que podría salir mal. ¡Hablar de tus preocupaciones las hace más pequeñas!", "¡Dibujar tu preocupación o contársela a alguien puede hacer que se sienta menos aterradora! ✏️"],
      ["Tranquilo", "La calma es ese sentimiento de paz y silencio cuando todo está bien. ¡Es un sentimiento muy bonito para practicar!", "¡Respirar lento y profundo puede cambiar tu cerebro a modo calma como por arte de magia! 🌊"],
      ["¡Los Sentimientos Cambian!", "Ningún sentimiento dura para siempre. Hasta los sentimientos más difíciles, como las nubes, siempre se van y cambian.", "¡Cada sentimiento que tienes pasa y llega algo nuevo! ⏱️"],
      ["¡Habla de tus Sentimientos!", "¡Hablar de tus sentimientos es una de las cosas más valientes e inteligentes que puedes hacer!", "¡Compartir un sentimiento con un amigo de verdad hace que se sienta más pequeño! 🧠"],
      ["¡Dibuja tus Sentimientos!", "Si no encuentras las palabras, ¡haz un dibujo de cómo te sientes! El arte es una gran manera de compartir emociones grandes.", "¡Los doctores y maestros usan el dibujo todo el tiempo para ayudar a los niños a compartir sus sentimientos! 🖌️"],
      ["¡Eres Amado!", "No importa lo que sientas hoy, hay personas que te quieren muchísimo.", "Sentirte querido hace que tu cuerpo y tu cerebro estén más sanos. ¡El amor es medicina de verdad! ❤️"]],
    quiz:[
      ["¿Qué debes hacer cuando te sientes triste?", ["Esconderte debajo de la cama", "Lastimar a alguien", "Hablar con un adulto que quieres", "Gritar para siempre"]],
      ["¿Qué ayuda a calmar tu cuerpo cuando estás enojado?", ["Romper algo", "Respirar profundo 🧘", "Comer muchos dulces", "Salir corriendo"]],
      ["¿Está bien sentir miedo?", ["No, nunca", "Solo los bebés sienten miedo", "¡Sí! Todos lo sentimos 🦁", "Solo de noche"]],
      ["¿Cómo se llama ese sentimiento burbujeante de no poder quedarte quieto?", ["Triste", "Enojado", "Con sueño", "😊 Emocionado"]],
      ["¿Cuál es una gran manera de compartir sentimientos sin palabras?", ["Ignorarlos", "Gritar muy fuerte", "🎨 Hacer un dibujo", "Irte a dormir"]],
      ["¿Qué significa sentirse ORGULLOSO?", ["Tienes hambre", "Tienes miedo", "Te esforzaste y lo hiciste genial 😎", "Quieres llorar"]],
      ["¿Qué debes hacer cuando los sentimientos se sienten DEMASIADO grandes?", ["Guardarlos en secreto", "Pedir ayuda a un adulto 🫶", "Fingir que no están", "Comer dulces"]],
      ["¿Cuánto duran los sentimientos?", ["Los sentimientos nunca cambian", "Duran exactamente una semana", "Se quedan para siempre", "Cambian, como las nubes 🌈"]],
      ["¿Qué hace hablar de tus sentimientos?", ["Te hace débil", "Hace los sentimientos más grandes", "Es muy valiente e inteligente 💪", "No está permitido"]],
      ["¿Cómo se llama ese sentimiento cálido y seguro de ser amado?", ["Enojado", "Preocupado", "😨 Asustado", "🥰 Querido"]]]},
    dental: { label:"Dientes Sanos", desc:"¡Mantén tu sonrisa brillante y sana!",
    facts:[
      ["¡Cepíllate Dos Veces al Día!", "Cepíllate los dientes cada mañana al despertar y cada noche antes de dormir. ¡Dos veces al día!", "¡Cepillarte 2 minutos dura lo mismo que tu canción corta favorita! 🎵"],
      ["¡El Hilo Dental Es un Arma Secreta!", "El hilo dental limpia entre tus dientes, donde el cepillo no llega. ¡A los gérmenes les encanta esconderse ahí!", "¡Usar hilo dental es como darles un abracito a tus dientes! 🤗"],
      ["¡El Azúcar Causa Caries!", "A los gérmenes pequeñitos de tu boca les ENCANTA el azúcar. ¡Se la comen y hacen agujeros en tus dientes llamados caries!", "¡Los dulces ácidos son muy duros con tus dientes! 😮"],
      ["¡Visita al Dentista!", "¡Ir al dentista es como un chequeo para tu sonrisa! Se aseguran de que tus dientes estén felices y sanos.", "¡Los dentistas usan un espejito para ver la parte de atrás de tus dientes! 🔍"],
      ["¡Agua Después de Comer!", "¡Tomar agua después de comer limpia el azúcar y los pedacitos de comida para que no dañen tus dientes!", "¡El agua es la única bebida 100% segura para tus dientes! 💙"],
      ["¡Los Dientes Son Súper Duros!", "¡Tus dientes son lo más duro de todo tu cuerpo, más duros que tus huesos!", "¡La parte brillante de afuera de tu diente es súper dura! 💎"],
      ["¡Los Dientes de Leche Importan!", "Tus dientes de leche guardan el espacio para tus dientes de adulto más grandes. ¡Son muy importantes!", "¡Tus dientes de adulto empiezan a salir como a los 6 años y tienen que durar toda tu vida! 🌱"],
      ["¡Los Lácteos Protegen los Dientes!", "¡La leche, el queso y el yogur ayudan a que tus dientes sean duros y fuertes!", "¡El queso es como un escudo para tus dientes! 🧀"],
      ["¡Las Meriendas Crujientes Limpian los Dientes!", "¡Las comidas crujientes como la manzana y la zanahoria tallan la superficie de tus dientes mientras las comes!", "¡A la manzana le dicen el cepillo de dientes de la naturaleza! 🪥"],
      ["¡Cepillarse en la Noche Es lo Más Importante!", "¡Cepillarte antes de dormir es muy importante porque en la noche haces menos saliva y los gérmenes se ponen cómodos!", "¡Tu boca hace menos saliva mientras duermes, así que cepillarte antes de dormir te protege toda la noche! 😴"],
      ["¡Cepíllate Dos Minutos!", "¡La mayoría de la gente se cepilla muy rápido! Cuenta hasta 120 o pon una canción para asegurarte de cepillarte el tiempo suficiente.", "La mayoría de los niños se cepillan solo 45 segundos. ¡Los dentistas quieren 2 minutos completos! ⏰"],
      ["¡Cepilla Cada Superficie!", "¡No olvides el frente, la parte de atrás y la parte de arriba de cada diente, y cepíllate la lengua para tener aliento fresco!", "Tu lengua también tiene gérmenes. ¡Dale una cepilladita! 👅"],
      ["¡Los Protectores Bucales Cuidan los Dientes!", "¡Cuando haces deporte, un protector bucal cuida tus dientes de golpes, caídas y accidentes!", "¡Un protector bucal es como un casco para tus dientes! ⚽"],
      ["¡Una Sonrisa Sana!", "¡Cuando cuidas tus dientes, tu sonrisa brilla y te sientes genial y orgulloso!", "Una sonrisa es una de las primeras cosas que la gente nota de ti. ¡Hazla brillar! 🌟"],
      ["¡Limpia tu Cepillo!", "¡Enjuaga tu cepillo con agua después de usarlo y déjalo secar al aire!", "A los gérmenes les gustan los lugares mojados. ¡Deja secar tu cepillo! 🦠"]],
    quiz:[
      ["¿Cuánto tiempo debes cepillarte los dientes?", ["2 segundos", "Súper rápido", "2 minutos completos ⏰", "Solo los fines de semana"]],
      ["¿Cómo se llaman los agujeros en los dientes?", ["Pecas", "🦷 Caries", "Hoyuelos", "Burbujas"]],
      ["¿Cuántas veces al día debes cepillarte?", ["Nunca", "Una vez a la semana", "Dos veces, en la mañana y en la noche ✌️", "Veinte veces"]],
      ["¿Qué bebida es 100% segura para tus dientes?", ["🧃 Jugo", "🥤 Refresco", "🍵 Té", "💧 Agua"]],
      ["¿Qué les encanta comer a los gérmenes que causan caries?", ["🥦 Brócoli", "💧 Agua", "🍬 Azúcar", "🥕 Zanahorias"]],
      ["¿Qué comida ayuda a que tus dientes sean fuertes?", ["🍭 Paletas", "🧁 Panquecitos", "🥛 Leche y lácteos", "🍟 Papas fritas"]],
      ["¿Cuál es el momento más importante para cepillarte?", ["Después del almuerzo", "Antes del desayuno", "Justo al mediodía", "🌙 Antes de dormir"]],
      ["¿Qué hace el dentista cuando lo visitas?", ["Te corta el pelo", "Revisa que tus dientes estén felices y sanos 🦷", "Te da dulces", "Mide qué tan alto eres"]],
      ["¿Qué merienda funciona como un cepillo natural?", ["🍫 Chocolate", "🍭 Dulces", "🍎 Manzana", "🍕 Pizza"]],
      ["¿Por qué debes usar protector bucal en los deportes?", ["Se ve genial", "Para correr más rápido", "Para proteger tus dientes 🛡️", "Porque el dentista te obliga"]]]},
    fitness: { label:"Muévete y Juega", desc:"¡Mueve tu cuerpo y ponte fuerte!",
    facts:[
      ["¡El Ejercicio Te Hace Fuerte!", "¡Correr, saltar, bailar y jugar hacen que tus músculos crezcan y que tu corazón sea súper fuerte!", "Tus músculos se hacen más fuertes cada vez que los usas, ¡como cargar una batería! ⚡"],
      ["¡El Ejercicio Ayuda a tu Cerebro!", "¡Mover tu cuerpo ayuda a que tu cerebro funcione mejor! Los niños que juegan y se mueven mucho aprenden muy bien en la escuela.", "¡Mover tu cuerpo te puede ayudar a sentirte feliz! 😊"],
      ["¡Muévete 60 Minutos!", "¡Los niños deben estar activos al menos 60 minutos cada día! ¡Jugar afuera cuenta!", "¡Jugar a atraparse, andar en bici o bailar: TODO cuenta como ejercicio! 🚴"],
      ["¡Estírate Después de Jugar!", "Después de correr y saltar, estirarte evita que tus músculos se sientan adoloridos y tiesos.", "¡Tus músculos de verdad crecen y se hacen más fuertes mientras duermes! 😴"],
      ["¡Un Corazón Fuerte!", "¡Correr y saltar hacen más fuerte el músculo de tu corazón para que haga su trabajo de bombear más fácil!", "Un corazón fuerte es un corazón feliz. ¡Cuídalo! 💓"],
      ["¡Huesos Fuertes!", "¡Correr, saltar y brincar ayudan a que tus huesos crezcan grandes y fuertes!", "¡Los niños activos crecen con huesos más fuertes que los protegen toda la vida! 🦴"],
      ["¡Duerme Mejor!", "¡Los niños que corren y juegan durante el día se duermen más rápido y duermen más profundo en la noche!", "¡Jugar mucho durante el día es la mejor receta para dormir bien en la noche! 🌙"],
      ["¡Moverte Te Hace Feliz!", "¡Cuando te mueves y juegas, tu cerebro te ayuda a sentirte feliz y tranquilo!", "¡Hasta una caminata corta de 10 minutos puede hacerte sentir mejor por horas! ⏰"],
      ["¡Estirarte Te Mantiene Flexible!", "¡Estirarte mantiene tu cuerpo flexible para que no te lastimes!", "Los cuerpos flexibles se lastiman menos. ¡Estírate todos los días! 🧘"],
      ["¡Nadar Es Increíble!", "Nadar trabaja casi todos los músculos de tu cuerpo al mismo tiempo. ¡Es un súper deporte!", "¡Nada siempre con un adulto que te esté cuidando! 🌊"],
      ["¡Los Deportes en Equipo Son Divertidos!", "¡Jugar en equipo te enseña a trabajar juntos, animar a tus amigos y ser un buen compañero!", "¡Los niños que juegan deportes en equipo hacen amigos más fácilmente! 🏆"],
      ["¡Andar en Bicicleta!", "¡Andar en bici fortalece tus piernas, ayuda a tu equilibrio y es un ejercicio súper divertido para tu corazón!", "¡Usa siempre casco cuando andes en bici! 🚵"],
      ["¡Toma Agua Cuando Juegues!", "Cuando corres y juegas, tu cuerpo suda. ¡Toma agua para mantenerte fresco y con energía!", "Puedes perder mucha agua cuando sudas. ¡Sigue tomando! 💦"],
      ["¡Juega Afuera!", "Jugar afuera en la naturaleza es todavía mejor para ti. ¡El aire fresco, el sol y las plantas te hacen sentir genial!", "¡Solo 5 minutos jugando en la naturaleza pueden mejorar tu ánimo! 🌳"],
      ["¡Haz Ejercicio con Amigos!", "¡Jugar y hacer ejercicio con amigos es más divertido y aguantas más porque te la pasas genial!", "La gente hace ejercicio por más tiempo cuando lo hace con un amigo. ¡Jueguen juntos! 🤝"]],
    quiz:[
      ["¿Cuánto tiempo deben estar activos los niños cada día?", ["5 minutos", "10 minutos", "60 minutos ⏰", "Todo el día y la noche"]],
      ["¿Qué hace el ejercicio por tu cerebro?", ["Lo apaga", "Lo hace más pequeño", "Lo ayuda a funcionar mejor y sentirse feliz 🧠", "Le da sueño"]],
      ["¿Qué debes hacer después de correr y saltar?", ["Comer muchos dulces", "🧘 Estirar tus músculos", "Ver tele por horas", "No cenar"]],
      ["¿Qué hace el ejercicio por tu corazón?", ["Lo hace más débil", "Lo hace más pequeño", "No hace nada", "Lo hace más fuerte 💪"]],
      ["¿Por qué debes tomar agua cuando juegas?", ["Para subir de peso", "Para reponer el agua que pierdes al sudar 💧", "Para ir más lento", "Para que el ejercicio sea más difícil"]],
      ["¿Qué hacen correr y saltar por tus HUESOS?", ["Los hacen más pequeños", "Se quedan igual", "Los hacen blandos", "Los hacen crecer grandes y fuertes 🦴"]],
      ["¿Qué deporte trabaja casi todos los músculos al mismo tiempo?", ["♟️ Ajedrez", "🏊 Natación", "📚 Leer", "😴 Tomar siesta"]],
      ["¿Qué pasa cuando haces mucho ejercicio durante el día?", ["No puedes dormir", "Duermes mejor en la noche 😴", "Te haces más bajito", "Te sientes enojado"]],
      ["¿Cómo te hace sentir mover tu cuerpo?", ["Cansado", "Con hambre", "Feliz y tranquilo 😊", "Enojado"]],
      ["¿Qué es MEJOR: un poquito de ejercicio cada día o MUCHO una vez por semana?", ["Mucho una vez por semana", "Un poquito cada día 🌟", "Los dos son exactamente iguales", "Ninguno funciona"]]]},
    sleep: { label:"Sueño y Descanso", desc:"¡Dormir ayuda a tu cuerpo y a tu cerebro a crecer!",
    facts:[
      ["¡Dormir Es Súper Importante!", "¡Cuando duermes, tu cuerpo crece, tu cerebro descansa y te preparas para un día nuevo!", "Crecer pasa casi siempre en la noche mientras duermes. ¡Dormir es como una poción mágica para crecer! 🧪"],
      ["¿Cuánto Debes Dormir?", "¡Los niños de tu edad necesitan dormir unas 10 a 12 horas cada noche para sentirse súper bien!", "¡Eso significa que casi la mitad de tu día deberías pasarla durmiendo! ¡Guau! 😲"],
      ["¡Dormir Te Ayuda a Aprender!", "Mientras duermes, tu cerebro guarda todo lo que aprendiste ese día, ¡como una computadora que guarda un archivo!", "¡Los niños que duermen bien recuerdan MUCHO mejor lo de la escuela al día siguiente! 📚"],
      ["¡Dormir Te Hace Feliz!", "¡Cuando duermes lo suficiente te sientes más feliz, más tranquilo y listo para divertirte con tus amigos!", "A un cerebro cansado le cuesta mucho estar contento. ¡Dormir te llena de alegría! 🌟"],
      ["¡Dormir Combate los Gérmenes!", "Mientras descansas, tu cuerpo se hace más fuerte para combatir los gérmenes. ¡Dormir es tu escudo!", "¡Los niños que duermen bien se enferman menos que los que no duermen lo suficiente! 🛡️"],
      ["¡Creces Mientras Duermes!", "¡Tu cuerpo hace mucho de su crecimiento mientras duermes profundamente!", "Creces mientras sueñas. ¡Dormir es el ingrediente secreto! 💫"],
      ["¡Pantallas Antes de Dormir!", "¡Las pantallas como las tabletas y la tele engañan a tu cerebro para que crea que es de día! Apágalas 1 hora antes de dormir.", "La luz de las pantallas le dice a tu cerebro que DESPIERTE. ¡Eso no ayuda a la hora de dormir! 💡"],
      ["¡Los Cuartos Frescos Ayudan a Dormir!", "Tu cuerpo duerme mejor cuando el cuarto está un poco fresco, ¡como una cueva acogedora! Ni muy caliente ni muy frío.", "¡Tu cuerpo se enfría un poquito cuando te duermes! ❄️"],
      ["¡Una Rutina Antes de Dormir Ayuda!", "¡Hacer las mismas cosas tranquilas cada noche, como leer o bañarte, le dice a tu cerebro que es hora de dormir!", "¡Las rutinas son como una canción de cuna para tu cerebro! 🎵"],
      ["¿Qué Son los Sueños?", "¡Los sueños pasan cuando tu cerebro está ocupado ordenando todo lo que pasó durante tu día!", "Hasta tu cerebro necesita ordenar. ¡Los sueños son como la limpieza de la casa del cerebro! 🧹"],
      ["¡Bostezar Es Normal!", "Bostezar es la manera en que tu cuerpo dice: ¡oye, ya me está dando sueño!", "Bostezar se contagia. ¡Ver a alguien bostezar te da ganas de bostezar también! 🫁"],
      ["¡Tu Cama Es para Dormir!", "Usar tu cama solo para dormir ayuda a tu cerebro a aprender que cama significa hora de dormir. ¡Es un hábito muy útil!", "Tu cerebro siempre está aprendiendo patrones, ¡incluso los de la hora de dormir! 🧠"],
      ["¡El Silencio Te Ayuda a Dormir!", "Los ruidos fuertes pueden despertar a tu cerebro dormido. ¡Un cuarto oscuro y silencioso es la cueva perfecta para dormir!", "¡Algunos niños duermen mejor con un sonido suave, como la lluvia o música tranquila! 🌧️"],
      ["¡Las Siestas También Son Geniales!", "¡Las siestas cortas durante el día pueden ayudar a los niños más pequeños a sentirse renovados y listos para jugar y aprender otra vez!", "¡Hasta algunos adultos toman siestas para sentirse con energía otra vez! 🎨"],
      ["¡Despierta a la Misma Hora!", "¡Acostarte Y despertarte a la misma hora todos los días mantiene feliz y sano el reloj de tu cuerpo!", "Tu cuerpo tiene su propio reloj por dentro. ¡Le encantan las rutinas! ⏰"]],
    quiz:[
      ["¿Cuánto necesitan dormir cada noche los niños de tu edad?", ["3 a 4 horas", "5 a 6 horas", "10 a 12 horas 😴", "20 horas"]],
      ["¿Qué hace tu cerebro con los recuerdos mientras duermes?", ["Los borra todos", "Los guarda y los ordena 🧠", "Nada", "Los hace más grandes"]],
      ["¿Qué debes apagar 1 hora antes de dormir?", ["Tu imaginación", "📺 Pantallas y tabletas", "Tu lamparita de noche", "El sol"]],
      ["¿Qué tipo de cuarto te ayuda a dormir mejor?", ["Caliente y ruidoso", "Muy iluminado", "Un poco fresco y silencioso 🌙", "Afuera en el frío"]],
      ["¿Por qué dormir es importante para crecer?", ["Solo creces comiendo", "Solo creces en la escuela", "Tu cuerpo crece mucho mientras duermes 🌟", "Solo creces en verano"]],
      ["¿Para qué sirven los sueños?", ["Siempre dan miedo", "Ayudan a tu cerebro a ordenar tu día 💤", "Te dan superpoderes", "Significan que estás enfermo"]],
      ["¿Qué es una RUTINA para dormir?", ["Comer dulces antes de dormir", "Hacer las mismas cosas tranquilas cada noche", "Desvelarte lo más que puedas", "Ver tele hasta quedarte dormido"]],
      ["¿Cómo te ayuda dormir a combatir los gérmenes?", ["No ayuda en nada", "Dormir te hace más débil", "Tu cuerpo fabrica defensores contra los gérmenes mientras duermes 🛡️", "Los gérmenes también se duermen"]],
      ["¿Por qué los niños cansados se ponen gruñones?", ["Comieron demasiado", "A un cerebro cansado le cuesta más estar contento 😊", "Están fingiendo", "El mal humor no tiene nada que ver con el sueño"]],
      ["¿Cuál es la MEJOR hora para acostarte?", ["A cualquier hora", "Lo más tarde posible", "A la misma hora cada noche ⏰", "Solo cuando estés muy cansado"]]]},
    habits: { label:"Hábitos Saludables", desc:"¡Los pequeños hábitos hacen una gran diferencia!",
    facts:[
      ["¡Empieza Bien el Día!", "¡Despertarte a la misma hora todos los días ayuda a tu cuerpo a saber cuándo estar despierto y cuándo dormir!", "¡Tu cuerpo tiene su propio despertador por dentro! ⏰"],
      ["¡Toma Agua al Despertar!", "Después de dormir toda la noche, ¡tu cuerpo tiene sed! Tomar agua en la mañana te despierta de inmediato.", "Pierdes agua solo con respirar en la noche. ¡El agua es la mejor bebida para despertar! 💧"],
      ["¡Lee Todos los Días!", "¡Leer aunque sea 15 minutos al día hace más fuerte tu cerebro y más grande tu imaginación!", "¡Los niños que leen todos los días conocen miles de palabras más que los que no leen! 🌟"],
      ["¡Ordena tu Espacio!", "¡Mantener ordenados tu cuarto y tu escritorio ayuda a tu cerebro a estar tranquilo y te facilita concentrarte y aprender!", "¡En un cuarto ordenado es fácil encontrar tus juguetes! 🧠"],
      ["¡Da las Gracias!", "¡Decir gracias y ser agradecido de verdad te hace sentir a TI más feliz y más sano cada día!", "¡Decir gracias también hace sonreír a los demás! 😊"],
      ["¡Descansa de las Pantallas!", "¡Dejar descansar tus ojos de las pantallas cada hora los mantiene sanos y ayuda a tu cerebro a recargarse!", "¡Mira por la ventana un ratito para descansar tus ojos! 👁️"],
      ["¡Pasa Tiempo Afuera!", "¡El aire fresco y la naturaleza ayudan a tu cerebro a calmarse, mejoran tu ánimo y te hacen sentir súper bien!", "¡Solo 5 minutos jugando en la naturaleza pueden hacerte más feliz! 🌳"],
      ["¡Sé Amable Todos los Días!", "Hacer algo amable por alguien más, como compartir o ayudar, ¡también te hace sentir genial A TI!", "¡Ser amable se siente bien para ti Y para tus amigos! 💛"],
      ["¡Sé Creativo!", "¡Dibujar, construir, cantar o bailar todos los días mantiene tu cerebro despierto y tus sentimientos sanos!", "¡Hacer arte ayuda a tu cerebro a pensar de maneras nuevas! 🌈"],
      ["¡Habla con Alguien de Confianza!", "Contarle tu día, las partes buenas Y las difíciles, a un adulto que quieres te ayuda a sentirte cerca de él.", "¡Hablar de tu día te ayuda a recordarlo! 🧠"],
      ["¡Cepíllate Antes de Dormir!", "¡Cepillarte los dientes cada noche antes de dormir es uno de los hábitos más importantes que puedes tener!", "¡Cepillarte en la noche es más importante que en la mañana porque a los gérmenes les encanta trabajar mientras duermes! 🌙"],
      ["¡Relájate Antes de Dormir!", "¡Hacer cosas tranquilas antes de dormir, como leer o dibujar, le dice a tu cerebro que ya casi es hora de dormir!", "¡Los niños con una rutina tranquila antes de dormir se duermen más rápido y duermen mejor! zzz 😴"],
      ["¡Come en la Mesa!", "Sentarte a comer sin pantallas ayuda a tu pancita a saber cuánta comida necesita, ¡y hace las comidas más divertidas!", "¡Las familias que comen juntas suelen ser más sanas y más felices! 🍽️"],
      ["¡Muévete un Poco Cada Hora!", "¡Levantarte y moverte cada hora mantiene tu sangre circulando y tu cerebro fresco!", "Estar sentado mucho tiempo puede hacer difícil poner atención. ¡Moverte ayuda! ⚡"],
      ["¡La Misma Hora de Dormir Cada Noche!", "¡Acostarte a la misma hora cada noche mantiene sano el reloj de tu cuerpo y hace las mañanas más fáciles!", "¡Los niños con una hora fija para dormir están menos cansados y más felices durante el día! ⭐"]],
    quiz:[
      ["¿Qué es bueno tomar al despertar en la mañana?", ["🧃 Jugo", "🥤 Refresco", "💧 Agua", "☕ Café"]],
      ["¿Cada cuánto debes descansar de las pantallas?", ["Nunca", "Solo los fines de semana", "Cada hora 👁️", "Una vez al día"]],
      ["¿Cómo te sientes TÚ cuando eres amable?", ["Triste", "Cansado", "Feliz y bien por dentro 💛", "Con hambre"]],
      ["¿Cuántos minutos de lectura al día hacen más fuerte tu cerebro?", ["0 minutos", "¡Solo 15 minutos! 📚", "5 horas", "Solo en la escuela"]],
      ["¿En qué ayuda acostarte a la misma hora cada noche?", ["Hace las mañanas más difíciles", "Mantiene sano el reloj de tu cuerpo ⭐", "Te hace soñar más", "No hace nada"]],
      ["¿Qué hace pasar tiempo en la naturaleza?", ["Te da frío", "Mejora tu ánimo y calma tu cerebro 🌿", "Te cansa", "Solo ayuda a los animales"]],
      ["¿Por qué debes ordenar tu espacio?", ["Solo para que los adultos estén contentos", "No hace nada", "Ayuda a tu cerebro a estar tranquilo y concentrado 🧠", "Hace más difícil encontrar las cosas"]],
      ["¿Qué hace decir gracias?", ["Nada especial", "Te hace sentir más feliz y más sano 🙏", "Solo ayuda a otras personas", "Te hace ver débil"]],
      ["¿Cuándo debes cepillarte los dientes?", ["Solo en la mañana", "Solo cuando se sienten sucios", "Cada mañana Y cada noche 🦷", "Una vez a la semana"]],
      ["¿Qué hace por tu cerebro moverte cada hora?", ["Lo cansa", "No hace nada", "Te ayuda a poner atención ⚡", "Te marea"]]]}
  },
};

// Returns the topic with its text swapped into the chosen language.
// Falls back to English for anything missing.
function localizeTopic(t, lang) {
  const tr = CONTENT[lang] && CONTENT[lang][t.id];
  if (!tr) return t;
  return {
    ...t,
    label: tr.label || t.label,
    desc:  tr.desc  || t.desc,
    facts: t.facts.map((f,i) => tr.facts && tr.facts[i]
      ? { ...f, title:tr.facts[i][0], text:tr.facts[i][1], fun:tr.facts[i][2] } : f),
    quiz:  t.quiz.map((q,i) => tr.quiz && tr.quiz[i]
      ? { ...q, q:tr.quiz[i][0], options:tr.quiz[i][1] } : q),
  };
}

function loadLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (LANGS.some(l => l.code === saved)) return saved;
  } catch (e) {}
  return "en";
}

// ── STAR RATING ───────────────────────────────────────────────────────────────
function Stars({ count }) {
  return (
    <div style={{ display:"flex", gap:6, justifyContent:"center" }}>
      {[...Array(3)].map((_,i) => (
        <span key={i} style={{ fontSize:34, filter:i<count?"none":"grayscale(1) opacity(0.3)", transition:"all 0.3s", animationDelay:`${i*0.1}s` }}>⭐</span>
      ))}
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function LabHealthLiteracy() {
  const [lang, setLang]       = useState(loadLang);
  const [screen, setScreen]   = useState("home");
  const [topicId, setTopicId] = useState(null);
  const [factOrder, setFactOrder] = useState([]);   // indices into topic.facts
  const [quizOrder, setQuizOrder] = useState([]);   // indices into topic.quiz
  const [factIdx, setFactIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [score, setScore]     = useState(0);
  const [selected, setSelected] = useState(null);
  const [showAns, setShowAns] = useState(false);
  const [stars, setStars]     = useState({});
  const [bounce, setBounce]   = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const ui = UI[lang] || UI.en;
  const topics = useMemo(() => TOPICS.map(t => localizeTopic(t, lang)), [lang]);
  const topic = topicId ? topics.find(t => t.id === topicId) : null;
  const activeFacts = topic ? factOrder.map(i => topic.facts[i]) : [];
  const activeQuiz  = topic ? quizOrder.map(i => topic.quiz[i]) : [];

  useEffect(() => {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.documentElement.lang = lang === "tl" ? "tl" : lang;
  }, [lang]);

  useEffect(() => {
    setBounce(true);
    const t = setTimeout(() => setBounce(false), 600);
    return () => clearTimeout(t);
  }, [screen]);

  const goHome = () => { setScreen("home"); setTopicId(null); setFactIdx(0); setQuizIdx(0); setScore(0); setSelected(null); setShowAns(false); };
  const pickTopic = (tp) => {
    setTopicId(tp.id);
    setFactOrder(pickIdx(tp.facts.length, 10));
    setQuizOrder(pickIdx(tp.quiz.length, 5));
    setScreen("topic");
  };
  const startLearn = () => { setFactIdx(0); setFactOrder(pickIdx(topic.facts.length, 10)); setScreen("learn"); };
  const startQuiz  = () => { setQuizIdx(0); setScore(0); setSelected(null); setShowAns(false); setQuizOrder(pickIdx(topic.quiz.length, 5)); setScreen("quiz"); };

  const nextFact = () => {
    if (factIdx < activeFacts.length - 1) setFactIdx(i => i+1);
    else setScreen("topic");
  };

  const pickAnswer = (i) => {
    if (showAns) return;
    setSelected(i);
    setShowAns(true);
    if (i === activeQuiz[quizIdx].answer) setScore(s => s+1);
  };

  const nextQuiz = () => {
    setSelected(null); setShowAns(false);
    if (quizIdx < activeQuiz.length - 1) setQuizIdx(i => i+1);
    else {
      // score already includes the last answer (counted in pickAnswer)
      const s = score === activeQuiz.length ? 3 : score >= 2 ? 2 : 1;
      setStars(prev => ({ ...prev, [topic.id]: Math.max(prev[topic.id]||0, s) }));
      setScreen("result");
    }
  };

  const finalScore = () => score;

  // ── SHARED FONT STYLE ──
  const font = { fontFamily: "'Fredoka One', cursive, sans-serif" };

  return (
    <div className="bs-app" lang={lang} style={{
      minHeight:"100vh",
      background:`linear-gradient(160deg, #FFF8E7 0%, #FFF0D6 100%)`,
      display:"flex",
      flexDirection:"column",
      alignItems:"center",
      padding:"0 0 40px 0",
      ...font,
    }}>

      {/* ── HEADER / BANNER ── */}
      <div style={{ width:"100%", maxWidth:640, marginBottom:20 }}>
        <div style={{ background:"#FFFFFF", padding:"14px 16px", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
          <img src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCACaAaQDASIAAhEBAxEB/8QAGwAAAgIDAQAAAAAAAAAAAAAAAAUEBgIDBwH/xABFEAABAwMBBQQGBwYFBAIDAAABAAIDBAUREgYTITFBIlFhgQcUcZGhsTI1QlJywdEVIzM0YnMWgpKy4SRDovBjwmR0g//EABoBAQADAQEBAAAAAAAAAAAAAAACAwQBBQb/xAAxEQACAgEDAQYFAwQDAAAAAAAAAQIDEQQSITEFEzNBUXEUIjI0YUKx8COBkcEVoeH/2gAMAwEAAhEDEQA/AOnIQhACEIQAhC01NXTUjNdVURQt75HhvzQG5CrtXtrYqbg2pfOe6GMn4nASqb0jUzSRBbpnjvfIG/LKHMl3QufD0hVk0rY6e1Rlzjhrd6ST8EO9IVZDK6OotUbXNOHN3pBHwTzwd/J0FCpEPpGpiQJ7bMwd7JA754TWl22sVQcOqXwHumjI+IyEOZLEhaaarpqtmulqIpm98bw75Lch0EIQgBeEgcyAvUsv/wDID+4PzVV1nd1ufoTrhvko+ozBBGQcoUGzfVkXn8ypylVPfBT9UcnHbJx9AQhCmRBCEIAQhCAEIQgBCEIAQhCAEIWmepigxvHcTyA5qMpKKy2dSbeEbkKEy50znaXFzPFw4KaCCMg5BUYWws+l5OyhKPVAheOcGtLnHAHEkpdJdBqxDHqHeeq5bdCr6mdhXKfQZIUKmuDZXiORuhx5HoVNUq7I2LMWclFxeGCEIUyIIQhACMqPXVTaOimqXAkRMLsDqub3O9zVExdVSve53EMacNaPYs9+oVWElll1VLs5zhHUEKhbNXeZldTxNle+CZwaWOOcZ6ju4q51dxo6IgVVQyMu5A8T7gu1aiNkdz4wLKZQljqSkLVTVMFVEJaeVsjDwy0rark0+UUtYBCELoBCEIAQhCAwlljhjMkr2sY3iXOOAPNVi6bdWujyykD6yQfc4M/1H8sqqbVXRl32kMElQWUMD90CDw4fSdj28M+CSVFM31ySKic6eJp4Px+aJ5lt8w+m4c3HbW81pLYpW0kZ6Qjj/qPH3YVfmlkmkMk8j5Hnm57i4+8qZFbieMz8eDf1UyKnih4sYM954laY6eb68FErUhVFTVE38KGR/iBw96lMs9Y76TWM/E79E0ZPI0jtEjuKlxOc5uXNwDy45Vy00V1ZTK6S6CmntFXBM2aOojY9hyCASiotNXUTOmlqY3yPOSSCE6Wp1RE37WT4Bd+GrznHJHv7MYyIX2esb9FrH/hd+qiy0tRD/Fhkb4kcPerXG9sjct+KHOLcYY52e5cemj5M6tRLzRUYpZIXiSGR0bxycxxB94Vgt22l5oiGyTNq4x9mYZP+ocfflZT0sFQ7t0fE/aHZPvChT2Q41U0uf6X8D71TLTyXTkujfF9eC8Wvbu11eGVgfRyH7/aZ/qH5gKzxSxzxiSGRsjHcnNOQfNcUho9FbHDXl1PG48XkcPfyTfZa6Ns+0gijnL6GZ+6cScA55Ox4Hr3ZWZvEtvmXrmO46ull/wD5Bv8AcHyKZpZf/wCRb/cHyKzazwJ+xfp/FibrN9WRefzKmqFZ/qyHz+ZU1S03gw9l+xG7xJe7BCEK8rBCwkljibqle1g73HC9ZIyRuqNzXDvBygMkIQgBCEIAQhCAEIQgBVisqj+8qHDJc7DQVZ1WaiHdzS08zMta7U0nqOYXmdpbtsfQ1aXGWRqWWolOZGgxnqRj3JnS1klNEYxh7c9nV08FBfLjktTpXEdkgHxXkx1HdPMXybZV71hoaVFc+oiMbgGtJ46eqgVEUkuN3OWAdMLUJHdSvd6/HZwD48lyeq7x5mFVtXBugbO1pbMQSPouBVjppDLTRvPNzQSq6yUFNbdV5IgeeH2T+S9DQWxjPGepn1MG459BkhCF7RgNVVURUlO+ed2ljBklVSW+1FwqHwwudAHNIj0njkceJ8VjthXOlrmUMbuxCA5473Hl7h80ot8jYjVFwky2PSXNjc4NORwJAOOC8vWWWWPZDp+DfRVGMO8kSpYZn5Elc1zzza5ziPelsrGF7mTwt1NOCHN4hRK6vZDC6aOVjnuGYhxIkOQNIx14/BOKuKKQ07qiobDK6FpLCMv8x7MLDOuUUpc8mmNiztZpt0sVDVxTxxNO6JLWknGe9RLlPWOkfUk75zzqe89PLuW6ellgG81skhccNe35EdCsGSELm+S4fKJpRfKGeyFwe25RMBIjqQWubnhkcj8Pir+qRsnTU8l23pcGuiYXMYBwJPAn4q7r19Fnu/xk83V+ICEIWwzAhCEAJXtJcP2XYqqqacSBmmP8R4D558k0VF9JlZiGioWn6TjK8ezgPmfcgZQOJPUn5qy01DHHTRsDjkDtEccnqklthE1Y0OOGsBefLl8U5jc6OXDMnpjllbdNDhyMlzfRHksZjfpznqFgrPZ7LFcAZqpoMJa5oLXYc1wI/wCVN/wfQas+tVOnu7P6K2V8IvDIwrlJZKWASQBzKYsBDGgjiBxVsh2ZtEJBdFJKR1fIfywpf7IthGPU2e8/qoPVR9DsqJMpS1OhY5+otyTwPH4q2VuzkEjS6ieY3/ccctP5hQ6LZmWV2u4SuijB4RRntH2np5KSvhjOSvuJp4EbWhrQAMAL1XBtltFO3+VYPF7zx95XjrRaZhhkbQe+OT/lQ+KgT+Fn1KTrfK7EbtLB9rHNZtcwZY5+ojmXK1P2Woi7MdTURDqBp4/BRLnsxTxUBNE4ulDtT5JXcmgEnAHkprUQZzuJFVrntqKd8AGQeRPQ9FXCCDg8D8k+HEJTXx6KpxHJ/aUNTDhSLKeODrmzFx/adgpalxzJp0SfibwP6+a9v/8AJM/uD5FVf0Z1mW1tA48i2Zg9vA/IK0bQfybP7g+RXj63wJ+x6Gm8WJvs/wBWQ+w/Mqaodo+rIfYfmVMVmn8GHsv2I2+JL3YIQk820VJHMWNZJI0HBe3GD7MnirW0upCMXLohLfamZ1zlbJnEZ0sHcMD5rKzVz4alpBOhxw4d6l3yS31lCa2KYCVmGlvJzvDHf4pDTPqIHtkYxhIOQ1x54VEq5b9yN0L6+62SOhoVPg2pqaid7XaITGdOljNeT3nJBxx6J7R3ujqaLfiaJsjWkujc/BBHPn7FpaweenkZoSLY++VG0Fm9eqKZsBMjmtDSSHAdRn3J6uHQQhCAEIQgBVu7SudcZW54MwB7lZFXb5CYq0TY7EoxnucP+F5vakZOjjyZp0jSs5FrntbzKGP1HgsHxOc7gt8NM8uGeAXlVaeqUc5PTk0kQ6QVVPRA1semTWQMuzq65HgsXmd1dDNE3VThhDiHAaXZ457zhbbpPa6ne0FZJuZqfD43F2k505BafyWVDFSmkMVudvGsP7yQHVqeRx49T/wrlRDc5PzM6nnET0VABwpUFTghwPEcQoMsLmu4jitkMbyWxt4uccAeJULa41/T1NDSaLpG7XG1w+0AVkeSxjZojaz7oAWS+jWccnhs5veS519rtXMzEfLCrtU3aS1V757NU1e5qHb3ERyA7kQW8umPYr1tLbTDcTXNGY5sZ/pdjHxASCSqkiq4oGM1B4JOTgBeQ7rKbZJI9aNcb6oojWCCveaitvEbd/NNvWh0bQWnHF2MYGfyW650FZJfjVSytdTty6ANHE6hxyccff0UwyOJHQDoENqp4RpaQ5g4hrmggexURunOxyfmsFi08Ukl5GyGMfs2Zs8jY2vIDXPzjOcqM2gc84hqKeU9A1/E+WFhUzzTkOmdnHADkB7AiicN5JEXaHTRmNrs4wT+vJVzg93U7KLgmydZ2z0F1gqJW4jaSHYI4gghXaC4UtQBu5W5PR3Aql2mRwpzFKANLjG0acYA4n4lOI6Jj8aC5jj939FdRq5UvYllGW6tT+Z9SzISKjrfU55Iah73hpA7A4D/AN8E8a4OaHNOQRkFexVdG1ZRhnBxfJ6hCFaQBcp2+qN/tRKzORBGyMe7UfmurLjG0su+2kuL85/6hw93D8l1HGZ2ZrWwVEh+kcNCb2p5N1pA7Dv3zeftSm3jFI3xJKa2gE3akODjfN+a9GtYqMcvqZfYmthaWxNDGk5w0YGUSziKJ0ksmljAXOJPAAL1VPaq5VUdY6ijk0wOiGpoA7WeeSsFklFZZu0unlqLFWmOae/22pnZDHO7W84bqYQCfama5hHI6KRskZw9hDmnuIV32ar6ivoJH1Tw97JNIdgAkYB44VVV254Zt1/Zyoj3lb4/I7bI5viFU79tNVGplpKImBkbix0n23Ec8dw+KtK5xdfrWs/vP+aXtpLA7IqhZY96zgjyPfK4ule57jzLjk/FZCnlEO+bG4R5xqARA1j52NlfoYTgu7k2jjnfC+npnx7hhw2V3Enrjhz49V51tuw+inPbwiEKq50BAFRUw5GQN4cFbH326vjMb6+YtcMEcOI9y3VbTMXiue2IxtzGG8n568fklClVbKSIRhXPmUVn2NkfIqJdGZYx/ccKXHyPtWmvbmkf4EH4r3alu0y9j5LX8ayWPX/RM2DqNxtRA3OBMx8Z92R8QuhbQfycf9z8iuV7PS7naG3SZ5VDAfM4/NdU2g/lI/7n5FeVrvt5exbpfFiSbR9WQew/MqYodp+rIPw/mVFv4du6cviMtMJDvo8kB3ZOnVj7OrGfJT0/hR9l+xy3xJe7JlaTNQTtgcHOLCOycqkTsdq4BXD9lUUsTJIaYUcukFr4AI3s8OHP2HIUKKhiqnzQ1Z3dXARrcwYbI08ngdM4Oe4gpbW5cou016qymVqMSahkcPELVMIp6kxPcCWxnAzyJ/PlwTWvktkcUlPCZ5nnhvGO0AewqJTtp92GyQDd9G6chV1XwisOSyWamqU5Kai8CqzWapkqZKieNsU0QEYfG8EP4cT7fllPqW2GeqjpDGNH2uGcN6/++Kl2+hmnJNLLGKfJIa4Dsk9OBzjPTCsFBSxUzHNY/XJntu657vD2LVu3cow7dvBIijjhibHExrGNGGtaMAD2LJCEAIQhACEJPc9oaagrG0jWOmnOMtacBue8qE5xgt0nhHYxcnhDha6iCOohdFK3U1yhU13gmcGvaY3Hv4j3piDlRrtruj8ryiUoSg+eCu1NoqYHEwfvo+n3h5LWyV0fZmY5h8RhP6yrho6d01Q8NY33k9w8VQrvcpbpVbx4LWN4Rsz9Efqs8OxlZJyrltX+UQ1HaqoSU1lky62SkukzZ3SvikA0uLQDqHmp9LFTUFKynpxhjPMk9SfFVgGXV2ZZAe7UVLpo6mrdiOTHEDtSYHtUruyrK45lYkvyU09sQtliFbbHLhJUyaYo3PPcApkMcFpdFPXEule4NYxg1aMnGT71pprXX7oAujx3tkyCtFTZ6mrjY+nn/hSaiYncTjpxxleNTXZXPc4Nv+eR7M5RksKXBaKeohqot7TyskZkjU05GQtqVbPU09PQuNRraZXl7YXNA3Q7uHvTVfQ1ycoJyWGedJJNpGE0Uc8To5WB7HDBB6qs1+zUrHF9E4SN+444cPYeqtK8c4NaXOIAAySeihdp4Wr5idV0638pzyaGWCTdzRujfzw4YK1kd4Wu7VxrbnLVfZccM8Gjl/74rS2T7riPNYX2b6SPfhW3FN9TbPgRHkorWPnkEMEbpZHcA1oySiole54jByAMnI59ylUlfW0kJbTS7oY46A0E+fNZZVKuWJPPsUWZ6InMjlpZm0s8gfUxt1yBo5d/HrjhkpxHWNihLuLpD9BjfpE/oq3FU5qnSTTTFwaXayzUHEjqeYwrbsmHeoPduSxjn5ZIXZMg712rT95bxwmZbXshlnkLaiohbFFQuj1DD5ZBhzhnJ9g96eRM3cTWZzgYys0L2K6tnmedKW4EIQrSILjldR+sVN1qzURsMVRJ2Dzd2iuxrid8Zu77XsI4tqZP9xXGm+jwMpdUTaBhfTRNaMnCeW7RT1dO44DWyNLj5pTQhxt1O9oxpaQXA8eZUuWQOp5Bgg6SMEYXqZ/p5/BhS32qP5/2X5LbxaILhDJJugaoRlsb9RHHplILftTPTxNiq4d+GjAeHYdjx6FTztdSY4UtRnuy39V5ne1yXJ7C0GroszBf3TFFHs/cH1kTaikcyHWNZc4Y09eRVyo6OnoYdzSxiNmc4znJ8SVXZNrz/wBqhH+eT9AtI2uqtXGkgI7tTlXCVUOjNWpo12qxujhemf8A0t65xdfrWs/vP+atlt2lpKuRsU7TTyOOBqOWk+3p5pIbPV3K7VhiaGRCd4Mj+Wc8h3lLnvS2js6D0tk+++XgSJtTXOGGkjjcx5ewYwOXtym8eyEAb+9rJS7+lgA+OV5JsfGf4VbIPxRg/IrPZpHYsSRtl2lpJ8OX/TEVyrYqpsbYmu7OSS4Y8lAVifsjVA9irgI8WuC3U2yJ1A1dWC3q2JvE+Z/RK9PKC2pE12hpYR4l+5XWMc2NryOD848cLVWfykv4VY9pKRsM1NFTRhsUcGAB+I/FVusOKSX2L3Ko7aMfg+V1Nyu1EprzZrpKIQT2uqFRG8zVDOw3m3tBdP2g/lIv7n5Fcns7N5eqFgHF1RGP/ILrG0H8rF/c/Irw9YmtPLLybdM07Y4RLtP1bB+H81LUS1fVsH4fzUtX0eFH2X7ELfrl7gkm0kRbCKpj92NJildkAaHEc/MfEp2l1/uEVss9RVTta9rW4DHDIeTwwVOSTi8nK21JNCWupKS22+CN0bBU1BILnnPLnj4KPQU/rNbFCc6SePsCq1feKOut8UVLaoYJ3OBcWOLseDR0BW2COvslXR1M8b4HSt1sDjxHHGD+nivKuojKakui8j3KapuvEniTyXWTZZu91Q1b2MJ4gtyfflT7VQT0TntfMXx/ZGefifFTqSdtTSxTtxiRodw8VtXowprjzFHj2X2SW2bBCEK4oBCFrnlbBA+Z4cWsaXENGTgIEsmxJpLTaK+4zVH06hhAkDJT2XY6gdUqqttodxLuKWVr8Ya57hwPfhItl7zT226mSre9sczNDnYzl2c5PxVEpwm1FrKNnw0qoSlY9r8l6luuNrEEZmpy4tb9Jp4keKl2qr3lPuyQZGjsgnmmDXMmiDmFr2PGQRxBBVfuFNFSO1QyOBcTpb3Ac+Kw21fCT7+pfL5o5CffR7ub58hXepKqqldvw4PYf4fRvsSQjCfmETS7yWo0N+1kaifYobKGarqN3FDqcc41cPiF7Oi7Votik3tfofPa/sq+M3OPzL1F+9O53ehnA5Dsdr2Z7k82foG10ErmTaJI3YLSMggjh+a0PsFfGxz3Uw0tGT28/AJjsvHuayVrpA0uZwYG4B8cqevlprYd1Y1l9Ec7Nq1VVveKLx0Ztmt1ZTNLh2mjnoJ+Szsu89bGNegA5xy81YFhHFHHndsDcnJwOZXjQ7NjXapwk8LyPoXqnKDjJGaEIXpGUEi2trvVbXuWHElQdH+Xr+nmnqqG1FHVVlxD4y17I2BoaOY6nzUZzjBfM8GnSRjK1buiKxu2vBDhkLDdSsPYc1w/qHH3qW+GSLg+NzfaFgiafQ+i4ZKstjkuvrJM7Y5WFpALcgg5/ReXO0VVrc0ThrmO5PYchNdkJQ26SR5/iRn4FW+eCKphdDOwPjcMFp6rNbpIWJtcM8fU3Spua8jlr2zCkllije5oGC5oJx7vz71023Qtp7dTwtbpDI2jHks6WlgpIRDTxiOMcgFuVlFPdRwZL7+84wCEIV5nBCEIAXINsodxtVXNxwe4PHm0H9V19c39JNIY7tTVQHZmi0k+LT+hC6jjFdleRQPI4hrj15dVufUSOY8EjBGOXJLLTIdM0PQ4f7uH5hTnfRPsW+LzT/Yz1x/rx90aVPtVJFPVM9cDmwOBAceyHO7sqAnVme6vY23z6DTRfvCMcXceA9mSvnLm1BtH3F0nGDaMmUFrLK0mpzunEMO85DHD28eHkkr45InaZWOY7GcOGCrnVW+nlhAbFHG9naje1gGkjl5KpV1ZLXVG+m0h2A0Bo4AKrT2ObZRprHNsjro1q+qaQ9TC0nxOFzldGtP1RR/2GfJenp+rMPbXhx9zfNkswDjJAysxQOP/AHz7v+VFulR6pb5ajdvkEQ1kM54HVQm3G4sqTTTQPkl3bZv+ll3gDXZAyTjjw81TqKt1mXBvhdH7/k8emaUOuBtCx3q4ceIyRnPislW57hcWtq5I2PigpNBljkl0vOrlpbxB8zxPAKwQazTxmUOD9I1B3MHxWjTSntUZRxhFd0Yp7ovORFtIM1MWDj92fmqleS0U7iBjU4AY8Oat20f83D/bPzVMv7hvomDnjU75Bek3ikxR5tMtkId/tTQNxnTIXn/KCV0vaD+Wi/H+Spfo3pTLeaiqI7MEOkHxcf0BV02h/l4fx/kvG1/28j1dJ4sSXavq2D8KlE4UW1/VsH4FLVtHhR9kQs+t+5pfPp6JXd6enuULIquISxMeH6CTgkd+PkmskYPRRnwE9Fb1OReBa2pjp3Hc0UUZyTlrcFIdrjUXakgZDCdcTySQcnBHirYaIu5tWbLdGDksC44prBZGzY9y6lf2KNzpoHxXB8ppmtAj3paAz2HuVvBBGQeCT3+po7baJJKmON+WlscbgDqcR/7lVmoqay0ejVrSXiqrSY4WOdxY15J4f5cnwyuLC4Kpy3PJKve3kcEz6aywR1sjHaXyufiNh8uLvLgk3+P75TTOkqKWimpw4YaxrmucPA5OFo2V2blusfbLIIIuDnMbwJ7got4ov2bcZ6UPLxEcAgcSqnOXUhydPsl2p71bY62l1BruDmOGHMcObT4rTtDfKaxUHrE7XSSPOmKFn0pHfkO8pF6MYXssFTKWPYyaqcWB5yeAAJPmCq9X1L9odrpnB0m5ik9WhH2dIOCR35OT7lY5YWTueDw2u6XOCpurKdgjL9W7iZpAHXSOZx1SynoJXTtdO4EsOWlhxqHiO7K7HTwR08DIYm6WMGkBQqqxWyrl3k1IzXnOppLSfcod2/InKTmsybbFmyFRKaealeSWRAOZw5Z6JxNQQVTI3Shwc1uMg4W2lpKejjLKeJsbTxOOvtW7W3vCk64yhsmsoKUlLcuopdY2Z7M7gPFoKm0dDDSNOjJcebjzUgyMH2h715vWd496qr0lNUt0I8k5XWSWGzNV250po6ps0OWtcctI+ye5Pt8z7zfeo9cxlVSPjBaXc24PVR1tHfV8dVyjtFmyXPRm2jqBU0zJRwJHEdx6relNpiqKUSb8aYzxDc5OfJNGFzhkgDuCt085zqUprDIWJRm1F8GSEIVxAUVu0lro5poH1GueHGuONpJGc48OirsW0MEs8jpqeaMPcTqzr9/JILxFJT7Z1xLTupM6upGSSDjmenLvVrsezdNUQxVs9QyoikAexsWdLh4lYNfpp3SUMZRrolXCLbfIwoaRlYGTtxuj2muxzUSoighkeaosjOojL3AA+zKs7WhrQ1oAAGAB0VY28Yx1tpiR2xN2T4YOfyWW3syuFXyyaaO16iUp49SbZJ6WSocynkheQ3J0YJHFO1RtjGn9rOxybCc+8K8rZoFinGSvUrFgIQhbTOCEIQAhCEAKsekCh9a2edO0ZfSvEn+Xk7558lZ1rnhZUQSQyjMcjS1w7wRgoDiNFMKesjkd9HOHew8Cnk8YjfpByCMpPW22ekustu0F8schY0D7XcfMcVNZO5hFPV/u54wGkO693FatPZHLg2Z7IS4mj0tI6LOGSaGQSQuex45FvAqRBEZHAn6I5lTlCfZ8G+HwenHt6cY7ZwTfvggNnuDmvaJagh/0u0eK0+rT4/hOTVCLs6teZD/n7U/lgl/kTOa5pw4EHuIXRbWQ2z0hcQAIGZJOAOCqMkbZG6XjIXtdLUVFNBAHHdwsDAwHAOBzPeUr0bhPh8ENX2pHVVRTWJJlqku9ta7Q6shJ5YB1fJY0k9npsxUj6SHWclrAGaiqhTwFjtT+Y5BSFp+Hj6nlu5lufBQ1E8dRJHTSyx/QkIaS32FZTVlNA3Ms7B4A5J8gqdgdwXq58OvU53z9CVcav12rMoBa0DS0HuVLr5/WK2SQfRzhvsHBPKyrEjXUtG7e1MnZa1nHHec8uSS0lvnqrpFbgwtmkkEZB+z3nyHFVX2R4rTLqIS5m0dG9HtD6rs/6w4YfVPL/wDKOA+RPmmW0P8AAh/GfkmdNBHTU0UEQxHEwMaPADCWbQ/wIfxn5Lytf9vI9HS+LEm2z6ug/AFKUW2fV0H4ApSup8OPsiuz637ghC8JwFaQPUZHeo8kjhyUaeWUsw15ae/gh3BS9vHSz3uFkoc6miDHNYDgSDOSD4Hko1xlrtr7jTRtpt3FBxjhactaernHgntfbaismD5KuTA6E5HuUikM1CwMj4jrwAz7lXseeo2Me2qgjtlvipYuIYO077x6lcx2qEkl5rhrcxxkdggcRxV3lulTHGXOGcdBn9VT7nOy41rpH088LjzJYSCfLKTi8cBweBrY9prfQbDU0FJLqrmRFojLTlryTknwyc+KjbEW6SWvjkeXPbD2nPcOZ6fFarXYW1koy94jHM6CPdnC6DbaOnoqUQ0zNLRzJ5k95UcSk+SOH5ktBQhXHSJWRyvjxFIWn2paGVUWQ6V7k9WJY09Ah1PAjL588c+YXj3ykdx9idGFp+yFrNM09B7kJKSERfOD9IrCUTSMI1uBPUJ/6o3P0Qsm0jAc4C6d3oos2z9VUO7VbUuHQOmcQE9sNpqqHH/Ukjrkl3zVhbBGPshZ4DRwC4ccsmMkjY2annl3BQJrzSxHBL8/hU2TiPoqBPT6s/u2n2hDiS8xDcqKju13gr9+6IsLd43d5L8HoemeR9gVhFxZ0LQO4AqE6j7mgexY+qP5YXcktsSa+6NHIBVTbEvuMUMzJZ4nwagDETxzj9E7dRPQKF5PJFwdxE5xS1lTE5onqBNpeHtbKMDI4jLccePiV1y01zq63U88zBFLIwOczPI9VBhtuTktb7kyhpRH1RtY4RGRKQgDAQuEAQhCAEIQgBCEICubRbLMu1Wyupal1LWRtADtOWuxyz181Rrxs1faSV89VTuqQTl0sXbB9o5j3LriEws5Hlg4ZBV1FMf3Mrmgc28x7kyp75yFTF/mZ+i6dc7Ba7pk1dHG6Q/9xvZf7wqjc/R7K3L7XVh46Rz8D/qH6KyNso9GVSqjLqiFT1dPUj9zK1x+7yPuW9Vm4Wq4Wx+K6llh48HEdk+xw4LKmutVBgOdvWdz+fvWmGpX6jPLTv8ASWRCiUdwgq+ywlsn3Hc/LvXtZXwUgw8lzyODG8/+Fo3xxnPBRslnGCUtM9VBTjM0rWnu6+5Iam7VU+Qx26Z3M5+9YUFsr7nJpoqWWc54uaOA9rjwWeWpX6UXx07f1E6ovg4imiz/AFP/AESyorKip/jSuIP2RwHuVxtno9nfh90qmxDrHD2j/qPD4FW62bO2q14NLRs3g/7j+0/3nl5LPK2UurNEaox6I5rZtnL5Vyxz0lO+nA4iaXsAezPE+5XrZ3ZVtpq3V9VVGqrHtILtOGtzzx1z4qyIVWFnJb5YBJ9of4MP4j8k4SfaL+FB+I/JZNf9vL+eZo0vixJ9t+roPwBVC/ekCS03yot0NofVNhLRvGyEZJAJ4aT34Vvt31fB+AKSr6fDj7Iqs+tnNx6VdTzGywTOkGeyJ+Pu0qZb/SFNWUlyqH2cxepQb4NMp7faAxnTw5pFss3Hpbrh3TVJ+JV/2ybq2Quo/wDxnn4KwgR9kNoDtPb56t1KKYRzbsND9eeAOc4HenjqZp6rlexW1VFs7sxLG6OSqrZ6txjpovpEaWjJPQcE/wBn/SNFcrvHbq63Oo5JX6GOEmoaugIIBCAuXqbO8rz1KM9Slu1G09Ds1SNlqQ6WaTO6gYcF2OZz0HiqqPSPcKWWKS7bPTU9JMey8FwOPDUAHfBDuWXs2+E88qPW0tNR0NRVbrXuYnSaeA1YBOPgplDWU9wooqykkEkEzdTHDqFhdG67VVt+9A8f+JQZZWdjNpYNpJqmNlvNN6u1rsmXXqznwHcreGho4LmHobb++uzu5sQ/3LqCHAVG2t2/dYbybfTUcdSWRgyOdIW6XHjjgO7HvVyrquKhoZ6uc4igjMjj4AZXHrDY59r/ANvXWoBMxY4w/wB0nUAPYBj/ADIDr1rrornbKaug/hzxh4HdkcvLklO2G03+GKGCp9U9Z3su707zRjgTnke5V30S3bfW2ptMru3TO3kYP3Hcx5O/3Ld6Xm52cpHd1WP9jkBGj9JtXJGJGbNVD2Hk5spIPnoTCyeki23KtZR1lNLQyyO0tL3BzM9xPDHmFnsptPYqXZi3U9RdKaOWKBrXsc/BaeoVN23qaLafaekh2dZ6xO5u7fIxhAe7PD3Dmf0QHZEr2ku5sVjqLkKff7nT+71ac5cBzwe9MomuZExrnanBoBPeVX/SAM7E3Mf0NP8A5tQFVb6V3P4MsLnHwqM//VSKL0qUzqkRXK1zUrCeL2v16fEjAPuU/wBFAA2TecDJqn/Jqk+ke2UlZsrVVUsbd/StD4pMcRxAIz3EHkgLPBNDVU8c9PI2SKRocx7TkOB5FZGNpXNtjNpHWXYGaqqYJaiKmrDE1rHAaQ4A9emT8VPn9KNqjpIJI6WaWeRup8TXACPwLjzPsCAvG4Yvdw1IL9thb7HbqeoqWvfPUxiSOnaRqwRzJ5AeKrlP6UdMzP2hZJoKeQ8JGyajj2EDPkUGS83GppLZQy1tbJu4IRqe7GfDkPFaLHd7dfaI1VukL2NdocHNLS088Eeaj3q5WubZKouMsQr7e+IOLGn6bSQPIg+YwoWwVZaaiwzy2qgNvpo53Bwe/USQ0EuJPgfggLQAB0XqoFb6RJ562Wn2cs01wZF9KUB2CO8ADOPEptsntpS7QyPpZIXUlcwEmJzshwHPB8OoQFpQqltXt1R7P1HqUMBq63ALo2u0tZnlk9/gFAs+3lfUV7Ka52GanbI1zmyN1Dg1pceDgM8B3oC2svVsfc3W1tdD6604MJdh2cZ4DrwU9cPbtPSM9ILtofVp3U+suERwH8Y9Ps5rq2y+0UG0tDLVU0EkLY5d2RIQSTgHp7UA6QhCAEIQgBCEIAQhCAxexkjCyRrXNcMFrhkFVm77D2uuDpKQGimPHMYywnxb+mFaEIDjV3sdxsU7TUx9jV+7mjOWk+3ofAry1Wa432pd6rHqGrMkz+DWnxP5BdgrKWGtpZaaoYHxStLXAhY0FFBb6KKkpmBsUTcAd/ifFdyR28ldtGw1tog2StzWTD74wwexvXzVojjjijEcTGsY3gGtGAPJZIXCQIQhACEIQAk+0X8OD8R+ScJPtFxjgx94/JY9f9vL+eZo0vjRGFu+r6f+2FIUe3/yEH9sfJSFop8OPsimf1M5Nsu8H0t139U1SPif0XQ9qxnZS6//AKkn+0qmbO7L3qi9IEl0qqPRSOmndvN408HascAc9QrxtDTzVez1xpqdhfNLTSMY0HGSWkAKwiUz0QUtObVW1ZhYajf7sSEdoN0g4B6cSUt27ibH6SrS9jQ0ybhziOp3hGfcArL6NbRcLNZqqC50zoJH1GtrS4HI0tGeBPcl+2Nhu1x23tldR0bpaWARa5A5oDcSEnmc8kAi2urpI/Sg2SWifXNpd2I6ZvN/Y1DHA9Tnl0TS+3raDaK0zW9ux9UxkwGHyaiWkHIIy0cUz242TrbhWwXqxSaLjAAC3VpL8ciDyyPHmEr/AG36RZoxSNs7WS8t/uMH25J0oCxeju23G1bNmmukRhk37nRsLgS1px3cuOVYbicW6pPdE/8A2lQdmKO50NligvNV6zV5c5zs5xk5xnrjv/RTblHJLbaqOJuqR8L2tHeS04QHOvQ3zu3/APH/AOy6cuP7P2bbqwGc222hm/Dde8dG7lnHN3iUzmrfSbgj1QN8WRxH8ygGfpXuvqlhit8bsSVr+0P6G8T8dPxVa2T27otnrGygNtlkkD3PfI2VoDyTzxjuwPJTbvs5tFtBtNb33Gjf6pFHDFLKXNAIABkOAepLuncuki30QAApKcAcgIm/ogOKWLaCGi27bdIYjT0lRO4SRl2dLHnjx8Dx8lefS44f4ZpR31jf9rkekTZOW601LPZqON1TE8se1mlmphHPoOBHxUXaW0bQXnYq00rqB7q+CTE7C9v2WlodnOOPD3oDPZvYOw3DZ6hrKmKd008LXvImIGT4BINsLK3Ym50FfYquaMy6sNc7JaW4zx6tOeRTK3s9I9toIaOmoYhDC0MYDuiQPbqWluyW1W013in2nduYI+BJc3Onq1rW8BnvPxQHTLdUmsttLVlukzwskLe7UAcfFJvSAcbE3M//ABtH/m1WCKNkUTI42hrGANaB0A5BI9tqGruWylbR0ERlqJdAawEDOHgnn4BAc42P2nvVotD6a32R9bBvnOMjWPOCQMjIGOg96l3i6bXbXRNtkVllpqdzgZAI3NDsctTnYAHVW30cWq4WexT0tzpjBKalz2tLgcgtbx4E9ytqA5/fbEyweiqqoC8PkBZJK8cnPMjc48OnkpHo3s9tl2RhqZqGnlmme8vfJEHE4cQBx6YCc7cUFVc9k6yjoYTNPJo0sBAzh4J5+AWOwlvq7ZspS0lfCYZ2OeXMJBxl5I5eCAp0MEN09L88Vwa18dPndROHZ7DRpGO7qugbQ0NLcLFWU9Yxpi3TnZd9ggEhw7iFVttNlLhPdYtoNnX6a+PBewEAuI4BwJ4ZxwIPMJRW1G3+0NMbXLbRSRSdmWTRuw4dckk8PYgI+ys0svoz2hgkJMcQJZnploJHvGfNeWqeSn9D11fCSHPqixxH3XFgPw4KzVlpo9l/RzX0Dp2bySB5e9xxvJHDHAe4D2KJ6PLbHctgKuhq2nc1U8gyOeMNGR7CPggFGxu0dfa7Cyltuy1VWOc5znVEZdpkOfBp5DA59Flb7XtDcNvKa+Psj7fGZmuly7AAxhx48SSPBZUdJtvsc+Wlt9KLhRFxczDdbfaACHNPeOScbPt21ud9gr7uRQ0UOc0+nSJMjGNOc+ZPDogEWwEUVx28uNXXgPqY95KwP6O14J8h811ghc22n2Ru9Bfzf9liTI9xkfEwgOa488A8HA9Qpuztw24rr1Sm6UXq9AzVvsxCPV2SBzOTxxyQCyla13prnBaMDVwxw/ghdNjjjjBEbGsBOTpGMlc02gsm0lu25ffrLR+tNkOpuMEDLNJa4ZB81cdlqi/1NLPLtFTRU0hkG6jYBwbjrxPVAPEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEIAQhCAEIQgBCEICu7S7IUe0lbSz1s8zGU7S3RHgasnPM8k6oaKmt1FFR0cTYoIm6WMHQKQhACEIQAhCEAIQhACEIQH//Z" alt="The LAB Project" style={{ height:90, objectFit:"contain", maxWidth:"85%" }} />
          {screen !== "home" && (
            <button onClick={goHome} className="btn" style={{ position:"absolute", right:16, background:C.red, border:"2px solid rgba(255,255,255,0.7)", borderRadius:20, padding:"8px 14px", color:C.white, fontSize:14, fontWeight:700, cursor:"pointer", ...font }}>
              {ui.home}
            </button>
          )}
        </div>
        <div style={{ background:C.blue, padding:"10px 20px 14px", borderRadius:"0 0 20px 20px", textAlign:"center" }}>
          <div style={{ color:C.white, fontWeight:900, fontSize:22, letterSpacing:1, ...font }}>
            🌟 BodySmart Kids 🌟
          </div>
          <div style={{ color:C.yellow, fontSize:15, fontWeight:700, ...font }}>{ui.tagline}</div>
          <label style={{ display:"inline-flex", alignItems:"center", gap:8, marginTop:10, color:C.white, fontSize:15, ...font }}>
            <span aria-hidden="true">🌐</span>
            <span className="bs-sr">{ui.language}</span>
            <select value={lang} onChange={e => setLang(e.target.value)} aria-label={ui.language} className="bs-lang">
              {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div style={{ width:"100%", maxWidth:640, padding:"0 16px" }}>

        {/* ── HOME SCREEN ── */}
        {screen==="home" && !showAbout && (
          <div className="pop">
            <div style={{ textAlign:"center", marginBottom:24 }}>
              <div className="float" style={{ fontSize:72, lineHeight:1, marginBottom:10 }}>🌈</div>
              <div style={{ fontSize:30, fontWeight:900, color:C.blue, marginBottom:6, ...font }}>{ui.pickTopic}</div>
              <div style={{ fontSize:20, color:"#666", ...font }}>{ui.tapPicture}</div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {topics.map((t, i) => (
                <div key={t.id} className="btn pop topic-card" onClick={() => pickTopic(t)}
                  style={{ background:t.bg, borderRadius:24, padding:"24px 16px", textAlign:"center", border:`4px solid ${t.color}`, boxShadow:`0 8px 20px ${t.color}44`, animationDelay:`${i*0.07}s`, position:"relative", cursor:"pointer" }}>
                  {stars[t.id] && (
                    <div style={{ position:"absolute", top:10, right:10, fontSize:16 }}>
                      {"⭐".repeat(stars[t.id])}
                    </div>
                  )}
                  <div style={{ fontSize:58, marginBottom:10, lineHeight:1 }}>{t.emoji}</div>
                  <div style={{ fontSize:20, fontWeight:900, color:t.color, marginBottom:6, ...font }}>{t.label}</div>
                  <div style={{ fontSize:16, color:"#555", lineHeight:1.5, ...font }}>{t.desc}</div>
                </div>
              ))}
            </div>

            {Object.keys(stars).length > 0 && (
              <div style={{ marginTop:24, background:C.yellow, borderRadius:20, padding:"18px 24px", textAlign:"center", border:`3px solid ${C.orange}` }}>
                <div style={{ fontSize:18, fontWeight:900, color:C.blue, ...font }}>{ui.yourStars}</div>
                <div style={{ display:"flex", justifyContent:"center", gap:18, marginTop:10, flexWrap:"wrap" }}>
                  {topics.filter(t=>stars[t.id]).map(t=>(
                    <div key={t.id} style={{ textAlign:"center" }}>
                      <div style={{ fontSize:24 }}>{t.emoji}</div>
                      <div style={{ fontSize:15, fontWeight:700, color:t.color, ...font }}>{"⭐".repeat(stars[t.id])}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setShowAbout(true)} className="btn"
              style={{ width:"100%", marginTop:20, padding:"15px", borderRadius:16, border:`2.5px solid ${C.blue}`, background:"transparent", color:C.blue, fontSize:16, fontWeight:700, cursor:"pointer", ...font }}>
              {ui.aboutBtn}
            </button>
          </div>
        )}

        {/* ── ABOUT SCREEN ── */}
        {showAbout && (
          <div className="pop">
            <div style={{ background:"#fff", borderRadius:24, padding:30, boxShadow:"0 8px 32px rgba(0,0,0,0.1)", border:`3px solid ${C.blue}`, marginBottom:16 }}>
              <div style={{ textAlign:"center", marginBottom:22 }}>
                <div style={{ fontSize:44, marginBottom:10 }}>📚</div>
                <h2 style={{ margin:0, fontSize:22, color:C.blue, fontWeight:900, ...font }}>{ui.aboutTitle}</h2>
                <p style={{ margin:"10px 0 0", fontSize:15, color:"#555", lineHeight:1.7, ...font }}>
                  {ui.aboutText}
                </p>
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {topics.map(t => (
                  <div key={t.id} style={{ background:t.bg, borderRadius:16, padding:"16px 18px", border:`2px solid ${t.color}33` }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                      <span style={{ fontSize:24 }}>{t.emoji}</span>
                      <span style={{ fontSize:16, fontWeight:900, color:t.color, ...font }}>{t.label}</span>
                    </div>
                    <div style={{ fontSize:13, color:"#444", lineHeight:1.7, ...font }}>
                      <strong>{ui.sources}</strong> {t.source}
                    </div>
                    {t.sourceUrl && (
                      <div style={{ fontSize:12, color:"#888", marginTop:4, ...font }}>
                        {ui.learnMore} <span style={{ color:C.blue }}>{t.sourceUrl}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ marginTop:22, padding:"16px 18px", background:"#f0f7ff", borderRadius:14, border:"1px solid #cce0ff" }}>
                <div style={{ fontSize:13, color:"#333", lineHeight:1.8, ...font }}>
                  <strong>{ui.keyOrgs}</strong><br/>
                  {ORGS.map(([abbr, name]) => (
                    <span key={abbr}>• <strong>{abbr}</strong>: {name}<br/></span>
                  ))}
                </div>
              </div>

              <div style={{ marginTop:16, padding:"14px 18px", background:"#fff8e7", borderRadius:14, border:`1px solid ${C.orange}44`, fontSize:13, color:"#555", lineHeight:1.7, ...font }}>
                ⚠️ <strong>{ui.disclaimerLabel}</strong> {ui.disclaimer}
              </div>
            </div>

            <button onClick={() => setShowAbout(false)} className="btn"
              style={{ width:"100%", padding:"16px", borderRadius:16, border:"none", background:C.blue, color:"#fff", fontSize:18, fontWeight:900, cursor:"pointer", boxShadow:`0 4px 14px ${C.blue}55`, ...font }}>
              {ui.backToTopics}
            </button>
          </div>
        )}

        {/* ── TOPIC SCREEN ── */}
        {screen==="topic" && topic && (
          <div className="pop">
            <div style={{ background:`linear-gradient(135deg, ${topic.color}, ${topic.color}cc)`, borderRadius:24, padding:28, textAlign:"center", marginBottom:20, boxShadow:`0 8px 28px ${topic.color}55` }}>
              <div className="wiggle" style={{ fontSize:80, lineHeight:1, marginBottom:12 }}>{topic.emoji}</div>
              <div style={{ fontSize:32, fontWeight:900, color:C.white, marginBottom:8, ...font }}>{topic.label}</div>
              <div style={{ fontSize:20, color:"rgba(255,255,255,0.95)", ...font }}>{topic.desc}</div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <button onClick={startLearn} className="btn" style={{ background:C.blue, border:"none", borderRadius:18, padding:"20px 24px", color:C.white, fontSize:23, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${C.blue}55`, display:"flex", alignItems:"center", justifyContent:"center", gap:12, ...font }}>
                {ui.learnFacts}
              </button>
              <button onClick={startQuiz} className="btn" style={{ background:C.orange, border:"none", borderRadius:18, padding:"20px 24px", color:C.white, fontSize:23, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${C.orange}55`, display:"flex", alignItems:"center", justifyContent:"center", gap:12, ...font }}>
                {ui.takeQuiz}
              </button>
            </div>

            {stars[topic.id] && (
              <div style={{ marginTop:20, textAlign:"center" }}>
                <div style={{ fontSize:16, color:"#666", marginBottom:6, ...font }}>{ui.bestScore}</div>
                <Stars count={stars[topic.id]} />
              </div>
            )}
          </div>
        )}

        {/* ── LEARN SCREEN ── */}
        {screen==="learn" && topic && activeFacts[factIdx] && (
          <div className="pop">
            {/* Progress dots */}
            <div style={{ display:"flex", justifyContent:"center", gap:10, marginBottom:18 }}>
              {activeFacts.map((_,i) => (
                <div key={i} style={{ width:14, height:14, borderRadius:"50%", background:i<=factIdx?topic.color:"#ddd", transition:"all 0.3s", transform:i===factIdx?"scale(1.4)":"scale(1)" }}/>
              ))}
            </div>

            {/* Fact card */}
            <div key={factIdx} className="pop" style={{ background:topic.bg, borderRadius:26, padding:32, border:`4px solid ${topic.color}`, boxShadow:`0 10px 28px ${topic.color}33`, marginBottom:18 }}>
              <div style={{ fontSize:68, textAlign:"center", marginBottom:14, lineHeight:1 }}>{activeFacts[factIdx].emoji}</div>
              <div style={{ fontSize:28, fontWeight:900, color:topic.color, textAlign:"center", marginBottom:14, ...font }}>{activeFacts[factIdx].title}</div>
              <div style={{ fontSize:21, color:"#333", lineHeight:1.9, textAlign:"center", marginBottom:18, ...font }}>{activeFacts[factIdx].text}</div>
              <div style={{ background:C.yellow, borderRadius:16, padding:"14px 18px", border:`2px solid ${C.orange}` }}>
                <div style={{ fontSize:17, fontWeight:900, color:C.orange, marginBottom:6, ...font }}>{ui.funFact}</div>
                <div style={{ fontSize:19, color:"#333", lineHeight:1.8, ...font }}>{activeFacts[factIdx].fun}</div>
              </div>
              {topic.source && (
                <div style={{ marginTop:12, padding:"10px 14px", background:"#f7f7f7", borderRadius:12, border:"1px solid #e0e0e0" }}>
                  <div style={{ fontSize:11, color:"#888", lineHeight:1.6, ...font }}>
                    📚 <strong>{ui.evidence}</strong> {topic.source}
                  </div>
                </div>
              )}
            </div>

            <button onClick={nextFact} className="btn" style={{ width:"100%", background:topic.color, border:"none", borderRadius:18, padding:"20px", color:C.white, fontSize:23, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${topic.color}55`, ...font }}>
              {factIdx < activeFacts.length - 1 ? ui.nextFact : ui.ready}
            </button>
          </div>
        )}

        {/* ── QUIZ SCREEN ── */}
        {screen==="quiz" && topic && activeQuiz[quizIdx] && (
          <div className="pop">
            {/* Score & progress */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
              <div style={{ background:C.yellow, borderRadius:24, padding:"8px 18px", fontWeight:900, color:C.blue, fontSize:20, border:`2px solid ${C.orange}`, ...font }}>
                ⭐ {score}/{activeQuiz.length}
              </div>
              <div style={{ display:"flex", gap:8 }}>
                {activeQuiz.map((_,i)=>(
                  <div key={i} style={{ width:16, height:16, borderRadius:"50%", background:i<quizIdx?topic.color:i===quizIdx?"#fff":C.white, border:`3px solid ${topic.color}`, transition:"all 0.3s" }}/>
                ))}
              </div>
            </div>

            {/* Question */}
            <div key={quizIdx} className="pop" style={{ background:topic.bg, borderRadius:26, padding:"28px 24px", border:`4px solid ${topic.color}`, boxShadow:`0 10px 28px ${topic.color}33`, marginBottom:18 }}>
              <div style={{ fontSize:18, fontWeight:700, color:topic.color, marginBottom:14, textAlign:"center", ...font }}>
                {ui.question(quizIdx+1, activeQuiz.length)}
              </div>
              <div style={{ fontSize:26, fontWeight:900, color:"#222", textAlign:"center", lineHeight:1.5, marginBottom:22, ...font }}>
                {activeQuiz[quizIdx].q}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {activeQuiz[quizIdx].options.map((opt,i) => {
                  const isCorrect = i === activeQuiz[quizIdx].answer;
                  const isSelected = i === selected;
                  let bg = C.white, border = `3px solid #ddd`, color = "#333";
                  if (showAns && isCorrect) { bg="#d4edda"; border=`3px solid #28a745`; color="#155724"; }
                  else if (showAns && isSelected && !isCorrect) { bg="#f8d7da"; border=`3px solid #dc3545`; color="#721c24"; }
                  return (
                    <div key={i} className={showAns?"":"opt"} onClick={()=>pickAnswer(i)}
                      style={{ background:bg, border, borderRadius:16, padding:"16px 20px", fontSize:21, fontWeight:700, color, display:"flex", alignItems:"center", gap:12, transition:"all 0.2s", cursor:showAns?"default":"pointer", boxShadow:isSelected&&showAns?"0 4px 14px rgba(0,0,0,0.15)":"none", ...font }}>
                      <span style={{ width:34, height:34, borderRadius:"50%", background:showAns&&isCorrect?"#28a745":showAns&&isSelected?"#dc3545":topic.color, color:C.white, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:15, flexShrink:0 }}>
                        {showAns && isCorrect ? "✓" : showAns && isSelected ? "✗" : String.fromCharCode(65+i)}
                      </span>
                      {opt}
                    </div>
                  );
                })}
              </div>

              {showAns && (
                <div className="pop" style={{ marginTop:18, padding:"14px 18px", borderRadius:16, background:selected===activeQuiz[quizIdx].answer?"#d4edda":"#fff3cd", border:`2px solid ${selected===activeQuiz[quizIdx].answer?"#28a745":"#ffc107"}`, textAlign:"center", fontSize:21, fontWeight:700, color:"#333", ...font }}>
                  {selected===activeQuiz[quizIdx].answer ? ui.correct : `${ui.answerIs} ${activeQuiz[quizIdx].options[activeQuiz[quizIdx].answer]}`}
                </div>
              )}
            </div>

            {showAns && (
              <button onClick={nextQuiz} className="btn" style={{ width:"100%", background:topic.color, border:"none", borderRadius:18, padding:"20px", color:C.white, fontSize:23, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${topic.color}55`, ...font }}>
                {quizIdx < activeQuiz.length-1 ? ui.nextQuestion : ui.seeStars}
              </button>
            )}
          </div>
        )}

        {/* ── RESULT SCREEN ── */}
        {screen==="result" && topic && (
          <div className="pop" style={{ textAlign:"center" }}>
            <div style={{ background:`linear-gradient(135deg, ${C.yellow}, ${C.orange})`, borderRadius:26, padding:36, border:`4px solid ${C.orange}`, boxShadow:`0 10px 36px ${C.orange}55`, marginBottom:18 }}>
              <div className="bounce" style={{ fontSize:90, lineHeight:1, marginBottom:14 }}>
                {finalScore()===activeQuiz.length?"🏆":finalScore()>=2?"🌟":"😊"}
              </div>
              <div style={{ fontSize:34, fontWeight:900, color:C.blue, marginBottom:10, ...font }}>
                {finalScore()===activeQuiz.length?ui.perfect:finalScore()>=2?ui.greatJob:ui.goodTry}
              </div>
              <div style={{ fontSize:23, color:"#333", marginBottom:18, fontWeight:700, ...font }}>
                {ui.youGot(finalScore(), activeQuiz.length)}
              </div>
              <Stars count={stars[topic.id]||1} />
              <div style={{ marginTop:18, fontSize:20, color:"#444", lineHeight:1.7, ...font }}>
                {finalScore()===activeQuiz.length
                  ? ui.msgPerfect
                  : finalScore()>=2
                  ? ui.msgGood
                  : ui.msgTry}
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <button onClick={startQuiz} className="btn" style={{ background:C.blue, border:"none", borderRadius:18, padding:"18px", color:C.white, fontSize:22, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${C.blue}55`, ...font }}>
                {ui.tryAgain}
              </button>
              <button onClick={startLearn} className="btn" style={{ background:topic.color, border:"none", borderRadius:18, padding:"18px", color:C.white, fontSize:22, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${topic.color}55`, ...font }}>
                {ui.readAgain}
              </button>
              <button onClick={goHome} className="btn" style={{ background:C.orange, border:"none", borderRadius:18, padding:"18px", color:C.white, fontSize:22, fontWeight:900, cursor:"pointer", boxShadow:`0 6px 18px ${C.orange}55`, ...font }}>
                {ui.anotherTopic}
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop:28, textAlign:"center", fontSize:13, color:"#999", lineHeight:2, ...font }}>
          <div>{ui.madeWith} <strong style={{ color:C.red }}>The LAB Project</strong></div>
          <div>{ui.poweredBy} <a href="http://www.thelabprojectofficial.org" target="_blank" rel="noopener noreferrer" style={{ color:C.red, fontWeight:700, textDecoration:"none" }}>The LAB Project</a> 🌈</div>
        </div>

      </div>
    </div>
  );
}
