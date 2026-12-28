// All wording lives here so clinicians can edit it without touching the app.
// [a|b] = masculine|feminine form. t = title, b = body, v = what the voice says, tip = note for grown-ups.
const TEXT = {
steps: {
  sit: {
    ar:{t:'اجلس[|ي] وظهرك مستقيم', b:'أو قف[|ي] باستقامة، وارفع[|ي] ذقنك قليلًا.', v:'اِجْلِس[ْ|ِي] أَوْ قِف[ْ|ِي]، وَاجْعَل[ْ|ِي] ظَهْرَك[َ|ِ] مُسْتَقِيمًا.', tip:'الجلوس المستقيم يفتح الصدر. لا تعطِ البخاخ لطفل مستلقٍ أو نائم.'},
    en:{t:'Sit up tall', b:'Or stand up straight. Lift your chin a little.', tip:'Sitting up opens the chest. Avoid giving it while your child is lying down or asleep.'}},
  cap: {
    ar:{t:'انزع[|ي] الغطاء', b:'انظر[|ي] داخل الفوهة: هل هي فارغة ونظيفة؟', v:'اِنْزَع[ْ|ِي] الغِطَاءَ، وَتَأَكَّد[ْ|ِي] أَنَّ الفُوَّهَةَ نَظِيفَةٌ.', tip:'بخاخ جديد أو لم يُستخدم منذ أيام؟ رُشّ بخات تجريبية في الهواء أولًا، والعدد مكتوب في نشرة البخاخ.'},
    en:{t:'Take the cap off', b:'Look inside the mouthpiece. Is it empty and clean?', tip:'New inhaler, or not used for several days? Spray test puffs into the air first. The leaflet says how many.'}},
  shake: {
    ar:{t:'رُجّ[|ي] البخاخ', b:'إلى أعلى وإلى أسفل، خمس مرات.', v:'رُجّ[َ|ِي] البَخَّاخَ جَيِّدًا، خَمْسَ مَرَّاتٍ.', tip:'الرج يخلط الدواء حتى تكون كل بخة بالجرعة نفسها. يُرج قبل كل بخة.'},
    en:{t:'Shake it well', b:'Up and down, five times.', tip:'Shaking mixes the medicine so every puff is the same. Shake before every puff.'}},
  join: {
    ar:{t:'أدخل[|ي] البخاخ في الأنبوبة', b:'ضع[|ي] فوهة البخاخ في الفتحة الخلفية للأنبوبة.', v:'أَدْخِل[ْ|ِي] البَخَّاخَ فِي الفَتْحَةِ الخَلْفِيَّةِ.', tip:'تأكد أن البخاخ واقف والعبوة المعدنية إلى أعلى.'},
    en:{t:'Put it in the spacer', b:'Push the mouthpiece into the hole at the back.', tip:'Keep the inhaler upright, with the metal can on top.'}},
  joinbig: {
    ar:{t:'ركّب[|ي] الأنبوبة الكبيرة', b:'اجمع[|ي] النصفين، ثم أدخل[|ي] البخاخ في الفتحة الخلفية.', v:'رَكِّب[ْ|ِي] نِصْفَيِ الأُنْبُوبَةِ، ثُمَّ أَدْخِل[ْ|ِي] البَخَّاخَ.', tip:'أمِل طرف البخاخ إلى أعلى قليلًا حتى ينفتح الصمام.'},
    en:{t:'Build the big spacer', b:'Join the two halves. Then push the inhaler into the back.', tip:'Tilt the inhaler end up slightly so the valve can open.'}},
  out: {
    ar:{t:'أخرج[|ي] الهواء بهدوء', b:'انفخ[|ي] بعيدًا عن البخاخ حتى يفرغ صدرك.', v:'أَخْرِج[ْ|ِي] الهَوَاءَ بِهُدُوءٍ، بَعِيدًا عَنِ البَخَّاخِ.', tip:'مع الصغار جدًا يمكن تجاوز هذه الخطوة والبدء بالتنفس العادي.'},
    en:{t:'Breathe out gently', b:'Blow away from the inhaler until your chest feels empty.', tip:'With very little ones you can skip this and go straight to normal breathing.'}},
  outdry: {
    ar:{t:'أخرج[|ي] الهواء بهدوء', b:'بعيدًا عن البخاخ. لا تنفخ[|ي] داخله أبدًا.', v:'أَخْرِج[ْ|ِي] الهَوَاءَ بِهُدُوءٍ. لَا تَنْفُخ[ْ|ِي] دَاخِلَ البَخَّاخِ.', tip:'النفخ داخل البخاخ يبعثر البودرة أو يرطبها فلا تصل الجرعة.'},
    en:{t:'Breathe out gently', b:'Away from the inhaler. Never blow into it.', tip:'Blowing in scatters the powder or makes it damp, so the dose is lost.'}},
  mask: {
    ar:{t:'ضع[|ي] القناع على وجهك', b:'يغطي الأنف والفم معًا، بلا أي فراغ.', v:'ضَع[ْ|ِي] القِنَاعَ عَلَى وَجْهِك[َ|ِ]، وَغَطّ[ِ|ِي] الأَنْفَ وَالفَمَ.', tip:'ثبّت القناع بلطف وإحكام. أي فراغ صغير يُضيع كثيرًا من الدواء. البكاء كذلك يقلل ما يصل إلى الرئة.'},
    en:{t:'Put the mask on', b:'Cover your nose and your mouth. No gaps!', tip:'Hold it gently but snugly. Even a small gap loses a lot of medicine, and so does crying.'}},
  lips: {
    ar:{t:'أغلق[|ي] شفتيك جيدًا', b:'ضع[|ي] الفوهة بين أسنانك وأغلق[|ي] شفتيك حولها.', v:'ضَع[ْ|ِي] الفُوَّهَةَ فِي فَمِك[َ|ِ]، وَأَغْلِق[ْ|ِي] شَفَتَيْك[َ|ِ] حَوْلَهَا.', tip:'اللسان تحت الفوهة، والتنفس من الفم لا من الأنف. لا يعضّ عليها.'},
    en:{t:'Close your lips tight', b:'Put the mouthpiece between your teeth and seal your lips around it.', tip:'Tongue under the mouthpiece, breathing through the mouth and not the nose. No biting.'}},
  twopen: {
    ar:{t:'افتح[|ي] الغطاء', b:'لُفّ[|ي] الغطاء وارفعه[|يه]. أمسك[|ي] البخاخ واقفًا.', v:'لُفّ[َ|ِي] الغِطَاءَ وَافْتَح[ْ|ِي] البَخَّاخَ. لَا تَرُجّ[َهُ|ِيهِ].', tip:'هذا النوع بودرة، فلا يُرج.'},
    en:{t:'Open the cover', b:'Unscrew the cover. Hold the inhaler upright.', v:'Unscrew the cover. Do not shake this one.', tip:'This is a dry powder. Do not shake it.'}},
  twload: {
    ar:{t:'لُفّ[|ي] القاعدة حتى تسمع[|ي] «تك»', b:'لُفّ[|ي]ها إلى آخرها، ثم أعد[|ي]ها حتى تسمع[|ي] الصوت.', v:'لُفّ[َ|ِي] القَاعِدَةَ إِلَى آخِرِهَا، ثُمَّ أَعِيد[َ|ِي]هَا حَتَّى تَسْمَع[َ|ِي] الصَّوْتَ.', tip:'يبقى البخاخ واقفًا أثناء التحميل. حمّل الجرعة مرة واحدة فقط لكل بخة.'},
    en:{t:'Twist until it clicks', b:'Turn the base all the way, then all the way back. Click!', tip:'Keep it upright while loading. Load only once for each dose.'}},
  dopen: {
    ar:{t:'افتح[|ي] القرص', b:'ادفع[|ي] المقبض بإبهامك حتى تسمع[|ي] «تك».', v:'اِفْتَح[ْ|ِي] القُرْصَ بِإِبْهَامِك[َ|ِ]، حَتَّى تَسْمَع[َ|ِي] الصَّوْتَ.', tip:'هذا النوع بودرة، فلا يُرج.'},
    en:{t:'Open the disc', b:'Push the thumb grip round until it clicks.', tip:'This is a dry powder. Do not shake it.'}},
  dload: {
    ar:{t:'اسحب[|ي] الذراع حتى تسمع[|ي] «تك»', b:'الجرعة جاهزة الآن. أبقِ[|ي] القرص مستويًا.', v:'اِسْحَب[ْ|ِي] الذِّرَاعَ حَتَّى تَسْمَع[َ|ِي] الصَّوْتَ. الجُرْعَةُ جَاهِزَةٌ.', tip:'لا تلعب بالذراع: كل سحبة تُهدر جرعة وتُنقص العداد.'},
    en:{t:'Slide the lever: click!', b:'Your dose is ready. Keep the disc level.', tip:'Every slide uses up a dose, so slide it only once.'}},
  gotidal: {
    ar:{t:'اضغط[|ي] مرة واحدة وتنفس[|ي]', b:'شهيق وزفير ببطء من الفم، {n} مرات، والأنبوبة في مكانها.', v:'بَخَّةٌ وَاحِدَةٌ فَقَطْ، ثُمَّ تَنَفَّس[ْ|ِي] بِبُطْءٍ. اِضْغَط[ْ|ِي] زِرَّ البَدْءِ عِنْدَمَا تَكُون[ُ|ِينَ] جَاهِز[ًا|َةً].', tip:'إذا صفّرت الأنبوبة فالتنفس أسرع من اللازم. صوت النقر الخفيف طبيعي، وهو حركة الصمام.'},
    en:{t:'Press once, then breathe', b:'Slowly in and out through your mouth, {n} times. Keep the spacer in place.', v:'One puff only, then breathe slowly. Tap start when you are ready.', tip:'If the spacer whistles, the breathing is too fast. A soft clicking is normal: it is the valve moving.'}},
  gohold: {
    ar:{t:'اضغط[|ي] مرة واحدة وخذ[|ي] شهيقًا', b:'شهيق واحد بطيء وعميق، ثم احبس[|ي] نفسك حتى {h}.', v:'بَخَّةٌ وَاحِدَةٌ، ثُمَّ شَهِيقٌ بَطِيءٌ وَعَمِيقْ. اِضْغَط[ْ|ِي] زِرَّ البَدْءِ عِنْدَمَا تَكُون[ُ|ِينَ] جَاهِز[ًا|َةً].', tip:'يحبس الطفل نفسه بقدر ما يرتاح. إن لم يستطع خمس ثوانٍ، فاختر التنفس العادي من صفحة الأهل.'},
    en:{t:'Press once, breathe in', b:'One slow, deep breath in. Then hold it up to {h}.', v:'One puff, then one slow deep breath. Tap start when you are ready.', tip:'Hold only as long as is comfortable. If your child can’t manage five seconds, switch to normal breaths on the grown-ups page.'}},
  gosolo: {
    ar:{t:'اضغط[|ي] مع الشهيق', b:'ابدأ[|ي] شهيقًا بطيئًا واضغط[|ي] في اللحظة نفسها، ثم احبس[|ي] نفسك حتى {h}.', v:'خُذ[ْ|ِي] شَهِيقًا بَطِيئًا وَاضْغَط[ْ|ِي] فِي اللَّحْظَةِ نَفْسِهَا. اِضْغَط[ْ|ِي] زِرَّ البَدْءِ عِنْدَمَا تَكُون[ُ|ِينَ] جَاهِز[ًا|َةً].', tip:'هذه أصعب طريقة، والتوقيت فيها يخطئ كثيرًا. اسأل الطبيب عن أنبوبة.'},
    en:{t:'Press as you breathe in', b:'Start a slow breath in and press at the same moment. Then hold up to {h}.', v:'Breathe in slowly and press at the same moment. Tap start when you are ready.', tip:'This is the hardest method and the timing often goes wrong. Ask the doctor about a spacer.'}},
  godry: {
    ar:{t:'شهيق سريع وقوي', b:'لا يوجد زر ضغط هنا: نفسك هو الذي يسحب الدواء. ثم احبس[|ي] نفسك حتى {h}.', v:'خُذ[ْ|ِي] شَهِيقًا سَرِيعًا وَقَوِيًّا مِنْ فَمِك[َ|ِ]. اِضْغَط[ْ|ِي] زِرَّ البَدْءِ عِنْدَمَا تَكُون[ُ|ِينَ] جَاهِز[ًا|َةً].', tip:'قد لا يشعر الطفل بأي طعم، وهذا طبيعي. إن كان لا يستطيع السحب بقوة، فأخبر الطبيب.'},
    en:{t:'One fast, strong breath in', b:'There is nothing to press: your breath pulls the medicine in. Then hold up to {h}.', v:'Breathe in fast and deep through your mouth. Tap start when you are ready.', tip:'There may be no taste at all, and that is normal. If your child can’t suck in hard, tell the doctor.'}},
  wait: {
    ar:{t:'استراحة قصيرة', b:'تنفس[|ي] بشكل عادي. البخة التالية بعد قليل.', v:'أَحْسَنْت[َ|ِ]! اِرْتَح[ْ|ِي] قَلِيلًا قَبْلَ البَخَّةِ التَّالِيَةِ.', tip:'بخة واحدة في كل مرة، وبين البخات من 30 إلى 60 ثانية.'},
    en:{t:'Little rest', b:'Breathe normally. The next puff is coming.', v:'Well done! Rest a little before the next puff.', tip:'One puff at a time, with 30 to 60 seconds in between.'}},
  rinse: {
    ar:{t:'مضمض[|ي] فمك وابصق[|ي] الماء', b:'تمضمض[|ي] وتغرغر[|ي] ثم ابصق[|ي]. لا تبلع[|ي] الماء.', v:'تَمَضْمَض[ْ|ِي] بِالمَاءِ، ثُمَّ ابْصُق[ْهُ|ِيهِ].', tip:'يحتوي هذا البخاخ على كورتيزون، والمضمضة تمنع فطريات الفم وبحة الصوت. من لا يستطيع البصق يغسل أسنانه أو يشرب ماء.'},
    en:{t:'Rinse and spit', b:'Swish, gargle, then spit it out. Don’t swallow.', tip:'This inhaler contains a steroid. Rinsing prevents mouth thrush and a hoarse voice. If your child is too young to spit, brush their teeth or offer a drink of water.'}},
  wipe: {
    ar:{t:'نظّف[|ي] وجهك', b:'امسح[|ي] مكان القناع بقطعة قماش مبللة.', v:'نَظِّف[ْ|ِي] وَجْهَك[َ|ِ] بَعْدَ القِنَاعِ.', tip:'خصوصًا مع بخاخ الكورتيزون، لأن الدواء يبقى على الجلد ويهيّجه.'},
    en:{t:'Wipe your face', b:'Use a damp cloth where the mask was.', tip:'This matters most with steroid inhalers, because medicine left on the skin can irritate it.'}},
  feel: {
    ar:{t:'كيف صدرك الآن؟', b:'يبدأ مفعول البخاخ المُسعِف خلال دقائق.', v:'كَيْفَ تَشْعُر[ُ|ِينَ] الآن؟', tip:'إذا احتاج طفلك البخاخ المُسعِف أكثر من يومين في الأسبوع، فراجع طبيبه.'},
    en:{t:'How is your chest now?', b:'The reliever starts to work within minutes.', v:'How do you feel now?', tip:'If your child needs the reliever on more than two days a week, book a review with their doctor.'}},
  close: {
    ar:{t:'أعد[|ي] الغطاء', b:'أخرج[|ي] البخاخ وأغلق[|ي]ه، وضع[|ي]ه في مكانه.', v:'أَعِد[ْ|ِي] الغِطَاءَ إِلَى مَكَانِهِ.', tip:'انظر إلى عدّاد الجرعات. إذا اقترب من الصفر فاطلب بخاخًا جديدًا.'},
    en:{t:'Put the cap back on', b:'Take the inhaler out, close it and put it away.', v:'Put the cap back on, and put it away.', tip:'Check the dose counter. If it is close to zero, ask for a new inhaler.'}}
},
// words used during the timed puff
cue: {
  ready:{ar:{t:'استعد[|ي]', v:'اِسْتَعِدّ[َ|ِي] الآن!'}, en:{t:'Get ready'}},
  press:{ar:{t:'اضغط[|ي] الآن!', v:'اِضْغَط[ِ|ِي] الآن!'}, en:{t:'Press now!', v:'Press!'}},
  pretend:{ar:{t:'تظاهر[|ي] بالضغط', v:'تَظَاهَر[ْ|ِي] بِالضَّغْطِ!'}, en:{t:'Pretend to press!'}},
  in:{ar:{t:'شهيق', v:'شَهِيقْ'}, en:{t:'Breathe in', v:'In'}},
  out:{ar:{t:'زفير', v:'زَفِيرْ'}, en:{t:'Breathe out', v:'Out'}},
  inslow:{ar:{t:'شهيق بطيء وعميق', v:'شَهِيقٌ بَطِيءٌ وَعَمِيقْ.'}, en:{t:'Slow, deep breath in', v:'Breathe in, slow and deep.'}},
  inpress:{ar:{t:'اضغط[|ي] مع شهيق بطيء', v:'اِضْغَط[ْ|ِي] وَخُذ[ْ|ِي] شَهِيقًا بَطِيئًا.'}, en:{t:'Press and breathe in slowly'}},
  infast:{ar:{t:'شهيق سريع وقوي!', v:'شَهِيقٌ سَرِيعٌ وَقَوِيّ!'}, en:{t:'Fast, strong breath in!'}},
  hold:{ar:{t:'احبس[|ي] نفسك', v:'اِحْبِس[ْ|ِي] نَفَسَك[َ|ِ].'}, en:{t:'Hold your breath'}},
  outslow:{ar:{t:'زفير بهدوء', v:'زَفِيرٌ بِهُدُوءٍ.'}, en:{t:'Breathe out gently'}},
  done:{ar:{t:'أحسنت!', v:'أَحْسَنْت[َ|ِ] يَا بَطَل[|َة]!'}, en:{t:'Well done!'}},
  finish:{ar:{t:'', v:'رَائِعٌ! أَنْهَيْت[َ|ِ] كُلَّ الخُطُوَاتِ.'}, en:{t:'', v:'Brilliant! You finished every step.'}}
},
num: { ar:['وَاحِد','اِثْنَان','ثَلَاثَه','أَرْبَعَه','خَمْسَه','سِتَّه','سَبْعَه','ثَمَانِيَه','تِسْعَه','عَشَرَه'],
       en:['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'] },
meds: {
  rel:{ ar:{n:'البخاخ المُسعِف', k:'موسّع للشعب الهوائية، مثل سالبوتامول', c:'غالبًا أزرق', when:'عند السعال أو الصفير أو ضيق الصدر، أو قبل الرياضة إذا وصفه الطبيب كذلك.', how:'يُرخي العضلات المشدودة حول أنابيب الهواء، فتنفتح بسرعة.', a:'العضلات ترتخي'},
        en:{n:'Reliever', k:'Bronchodilator, such as salbutamol', c:'Usually blue', when:'When you cough, wheeze or feel tight, or before sport if your doctor said so.', how:'It loosens the tight muscles around your air tubes, so they open quickly.', a:'Muscles relax'}},
  pre:{ ar:{n:'البخاخ الواقي', k:'كورتيزون، مثل فلوتيكازون أو بيكلوميثازون أو بوديزونيد', c:'غالبًا برتقالي أو بني', when:'كل يوم، حتى عندما تشعر[|ين] أنك بخير.', how:'يهدّئ التورم داخل أنابيب الهواء شيئًا فشيئًا، يومًا بعد يوم.', a:'التورم يهدأ', no:'لا يفيد هذا البخاخ في ضيق النفس المفاجئ. استخدم[|ي] البخاخ المُسعِف.'},
        en:{n:'Preventer', k:'Steroid, such as fluticasone, beclometasone or budesonide', c:'Often orange or brown', when:'Every day, even when you feel well.', how:'It calms the swelling inside your air tubes, bit by bit, day after day.', a:'Swelling calms down', no:'This one does not help sudden wheezing. Use your reliever for that.'}},
  com:{ ar:{n:'البخاخ المركّب', k:'كورتيزون مع موسّع طويل المفعول، مثل بوديزونيد/فورموتيرول', c:'غالبًا أحمر أو بنفسجي', when:'كل يوم، حتى عندما تشعر[|ين] أنك بخير.', how:'دواءان في بخاخ واحد: يهدّئ التورم ويُرخي العضلات.', a:'التورم يهدأ والعضلات ترتخي', no:'لا تستخدم[|ي]ه لضيق النفس المفاجئ إلا إذا كتب الطبيب ذلك في خطتك.'},
        en:{n:'Combination', k:'Steroid plus long-acting bronchodilator, such as budesonide/formoterol', c:'Often red or purple', when:'Every day, even when you feel well.', how:'Two medicines in one: it calms the swelling and loosens the muscles.', a:'Swelling calms, muscles relax', no:'Do not use it for sudden wheezing unless your doctor wrote that in your plan.'}}
},
devs: {
  mask:{ar:{n:'أنبوبة مع قناع', a:'غالبًا تحت 4 سنوات'}, en:{n:'Spacer with mask', a:'Usually under 4'}},
  mouth:{ar:{n:'أنبوبة مع فوهة', a:'غالبًا من 4 سنوات'}, en:{n:'Spacer with mouthpiece', a:'Usually 4 and over'}},
  big:{ar:{n:'أنبوبة كبيرة', a:'نصفان يُركّبان معًا'}, en:{n:'Big spacer', a:'Two halves that join'}},
  solo:{ar:{n:'بخاخ بدون أنبوبة', a:'للأكبر سنًا، إذا وصفه الطبيب'}, en:{n:'Puffer, no spacer', a:'Older children, if the doctor says'}},
  twist:{ar:{n:'بخاخ اللف', a:'بودرة، غالبًا فوق 6 سنوات'}, en:{n:'Twist inhaler', a:'Powder, usually over 6'}},
  disc:{ar:{n:'بخاخ القرص', a:'بودرة، غالبًا فوق 6 سنوات'}, en:{n:'Disc inhaler', a:'Powder, usually over 6'}}
}
};
const gen = (s, girl) => (s||'').replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => girl ? f : m);
if (typeof module !== 'undefined') module.exports = { TEXT, gen };
