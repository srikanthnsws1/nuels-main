"""Explanations for the RRB / AP Police SI / Constable banks (English + Telugu), shown in the review
for questions the learner answered wrongly.

  - FACT_EXPLAIN: one (English, Telugu) pair per row of facts_competitive.FACTS, in the same order.
    When you append a question there, append its explanation here too.
  - explain_generated(): worked solutions for the template questions, worked out from the question text.

Explanations are uploaded with the answer key (quizKeys/{bank}/items/{n}), so they stay hidden until the
learner has submitted. Changing an explanation is safe; it doesn't move any question.
"""
import datetime
import math
import re

FACT_EXPLAIN = {
    "CE-PHY": [
        ("Force is measured in newtons (N): 1 N is the force that gives 1 kg an acceleration of 1 m/s². Joule is for energy, watt for power and pascal for pressure.",
         "బలాన్ని న్యూటన్ (N) లలో కొలుస్తారు: 1 కి.గ్రా. ద్రవ్యరాశికి 1 మీ./సె.² త్వరణం ఇచ్చే బలమే 1 N. జౌల్ శక్తికి, వాట్ సామర్థ్యానికి, పాస్కల్ పీడనానికి ప్రమాణాలు."),
        ("Power is the rate of doing work, measured in watts: 1 W = 1 joule per second.",
         "పని చేసే రేటే సామర్థ్యం (పవర్); దీని ప్రమాణం వాట్: 1 W = సెకనుకు 1 జౌల్."),
        ("Light travels about 3 × 10⁸ m/s (3 lakh km per second) in vacuum. 340 m/s is the speed of sound in air.",
         "శూన్యంలో కాంతి వేగం సుమారు 3 × 10⁸ మీ./సె. (సెకనుకు 3 లక్షల కి.మీ.). 340 మీ./సె. గాలిలో శబ్ద వేగం."),
        ("A convex mirror always gives an upright, smaller image and covers a wider field of view, so drivers see more of the road behind.",
         "కుంభాకార దర్పణం ఎప్పుడూ నిటారుగా, చిన్నదైన ప్రతిబింబాన్ని ఇస్తుంది, ఎక్కువ దృశ్య క్షేత్రాన్ని చూపుతుంది. అందుకే వెనుక చూపు అద్దంగా వాడతారు."),
        ("Resistance is measured in ohms (Ω). Ampere is for current, volt for potential difference and coulomb for charge.",
         "నిరోధాన్ని ఓమ్ (Ω) లలో కొలుస్తారు. ఆంపియర్ విద్యుత్ ప్రవాహానికి, వోల్ట్ పొటెన్షియల్ భేదానికి, కూలుంబ్ ఆవేశానికి ప్రమాణాలు."),
        ("A generator (dynamo) turns mechanical energy into electrical energy. An electric motor does the opposite.",
         "జనరేటర్ (డైనమో) యాంత్రిక శక్తిని విద్యుత్ శక్తిగా మారుస్తుంది. విద్యుత్ మోటార్ దీనికి వ్యతిరేకంగా పనిచేస్తుంది."),
        ("Sound needs a medium (solid, liquid or gas) to travel. A vacuum has no particles, so sound cannot pass through it.",
         "శబ్దం ప్రయాణించడానికి యానకం (ఘన, ద్రవ, వాయు) కావాలి. శూన్యంలో కణాలు ఉండవు కాబట్టి శబ్దం ప్రయాణించదు."),
        ("In myopia, distant objects look blurred. A concave (diverging) lens spreads the light so the image forms on the retina.",
         "హ్రస్వ దృష్టిలో దూరపు వస్తువులు స్పష్టంగా కనిపించవు. పుటాకార (అపసార) కటకం కాంతిని విస్తరింపజేసి ప్రతిబింబం రెటీనాపై పడేలా చేస్తుంది."),
        ("At normal atmospheric pressure (sea level), pure water boils at 100 °C and freezes at 0 °C.",
         "సాధారణ వాతావరణ పీడనం (సముద్ర మట్టం) వద్ద స్వచ్ఛమైన నీరు 100 °C వద్ద మరుగుతుంది, 0 °C వద్ద గడ్డకడుతుంది."),
        ("A barometer measures atmospheric pressure. A thermometer measures temperature, a hygrometer humidity and an ammeter current.",
         "బారోమీటర్ వాతావరణ పీడనాన్ని కొలుస్తుంది. థర్మామీటర్ ఉష్ణోగ్రతను, హైగ్రోమీటర్ తేమను, అమ్మీటర్ విద్యుత్ ప్రవాహాన్ని కొలుస్తాయి."),
        ("Common salt is sodium chloride, NaCl. KCl is potassium chloride, NaOH is caustic soda and CaCO₃ is limestone.",
         "సాధారణ ఉప్పు సోడియం క్లోరైడ్ (NaCl). KCl పొటాషియం క్లోరైడ్, NaOH కాస్టిక్ సోడా, CaCO₃ సున్నపురాయి."),
        ("Pure water is neutral, so its pH is 7. Below 7 is acidic, above 7 is basic.",
         "స్వచ్ఛమైన నీరు తటస్థం, కాబట్టి దాని pH 7. 7 కంటే తక్కువ ఆమ్లం, 7 కంటే ఎక్కువ క్షారం."),
        ("Air is about 78% nitrogen and 21% oxygen; carbon dioxide and argon are small amounts.",
         "గాలిలో సుమారు 78% నైట్రోజన్, 21% ఆక్సిజన్ ఉంటాయి; కార్బన్ డయాక్సైడ్, ఆర్గాన్ చాలా తక్కువ."),
        ("Nitrous oxide (N₂O) is called laughing gas; it is used as a mild anaesthetic.",
         "నైట్రస్ ఆక్సైడ్ (N₂O) ను లాఫింగ్ గ్యాస్ అంటారు; దీన్ని తేలికపాటి మత్తుమందుగా వాడతారు."),
        ("Diamond, a form of carbon, is the hardest natural substance. Graphite, another form of carbon, is soft.",
         "కార్బన్ రూపమైన వజ్రం అత్యంత కఠినమైన సహజ పదార్థం. కార్బన్ యొక్క మరో రూపమైన గ్రాఫైట్ మెత్తగా ఉంటుంది."),
        ("Mercury is the only metal that is liquid at room temperature, which is why it was used in thermometers.",
         "గది ఉష్ణోగ్రత వద్ద ద్రవంగా ఉండే ఏకైక లోహం పాదరసం; అందుకే దీన్ని థర్మామీటర్లలో వాడేవారు."),
        ("Gold's symbol Au comes from its Latin name 'Aurum'. Ag (Argentum) is silver.",
         "బంగారం సంకేతం Au, లాటిన్ పేరు 'ఆరమ్' నుండి వచ్చింది. Ag (ఆర్జెంటమ్) వెండి."),
        ("Rust forms when iron reacts with oxygen and moisture; gaining oxygen is oxidation.",
         "ఇనుము ఆక్సిజన్, తేమతో చర్య జరిపి తుప్పు ఏర్పడుతుంది; ఆక్సిజన్ కలవడమే ఆక్సీకరణం."),
        ("Lemons and other citrus fruits contain citric acid. Vinegar has acetic acid, curd has lactic acid and tamarind has tartaric acid.",
         "నిమ్మ వంటి సిట్రస్ పండ్లలో సిట్రిక్ ఆమ్లం ఉంటుంది. వెనిగర్‌లో ఎసిటిక్, పెరుగులో లాక్టిక్, చింతపండులో టార్టారిక్ ఆమ్లం ఉంటాయి."),
        ("Baking soda is sodium bicarbonate (NaHCO₃). Sodium carbonate is washing soda.",
         "బేకింగ్ సోడా సోడియం బైకార్బొనేట్ (NaHCO₃). సోడియం కార్బొనేట్ వాషింగ్ సోడా."),
        ("Carbon has 6 protons, so its atomic number is 6. 12 is its mass number.",
         "కార్బన్‌లో 6 ప్రోటాన్లు ఉంటాయి, కాబట్టి పరమాణు సంఖ్య 6. 12 దాని ద్రవ్యరాశి సంఖ్య."),
        ("Frequency (vibrations per second) is measured in hertz (Hz). Decibel measures loudness.",
         "పౌనఃపున్యం (సెకనుకు కంపనాలు) హెర్ట్జ్ (Hz) లలో కొలుస్తారు. డెసిబెల్ శబ్ద తీవ్రతకు ప్రమాణం."),
        ("Newton's first law says a body stays at rest or in uniform motion unless a force acts on it. This property is inertia.",
         "బలం ప్రయోగించనంత వరకు వస్తువు నిశ్చల స్థితిలో లేదా సమ వేగంతో ఉంటుందని న్యూటన్ మొదటి నియమం చెబుతుంది. ఈ లక్షణమే జడత్వం."),
        ("J. J. Thomson discovered the electron (1897). Rutherford found the nucleus and Chadwick the neutron.",
         "జె. జె. థామ్సన్ ఎలక్ట్రాన్‌ను కనుగొన్నారు (1897). రూథర్‌ఫర్డ్ కేంద్రకాన్ని, చాడ్విక్ న్యూట్రాన్‌ను కనుగొన్నారు."),
        ("The ozone layer in the stratosphere absorbs most of the Sun's harmful ultraviolet (UV) rays.",
         "స్ట్రాటోస్ఫియర్‌లోని ఓజోన్ పొర సూర్యుని హానికరమైన అతినీలలోహిత (UV) కిరణాలను ఎక్కువ భాగం గ్రహిస్తుంది."),
        ("An ammeter measures current and is connected in series. A voltmeter measures potential difference.",
         "అమ్మీటర్ విద్యుత్ ప్రవాహాన్ని కొలుస్తుంది, దీన్ని శ్రేణిలో కలుపుతారు. వోల్ట్‌మీటర్ పొటెన్షియల్ భేదాన్ని కొలుస్తుంది."),
        ("Methane traps heat in the atmosphere, so it is a greenhouse gas (like CO₂). Nitrogen, oxygen and argon are not.",
         "మీథేన్ వాతావరణంలో వేడిని బంధిస్తుంది, కాబట్టి ఇది గ్రీన్‌హౌస్ వాయువు (CO₂ లాగే). నైట్రోజన్, ఆక్సిజన్, ఆర్గాన్ కావు."),
        ("Heating gypsum (calcium sulphate dihydrate) gives Plaster of Paris.",
         "జిప్సం (కాల్షియం సల్ఫేట్ డైహైడ్రేట్) ను వేడి చేస్తే ప్లాస్టర్ ఆఫ్ పారిస్ వస్తుంది."),
        ("A light year is the distance light travels in one year (about 9.46 × 10¹² km), so it measures distance, not time.",
         "కాంతి ఒక సంవత్సరంలో ప్రయాణించే దూరమే కాంతి సంవత్సరం (సుమారు 9.46 × 10¹² కి.మీ.); ఇది దూరానికి ప్రమాణం, కాలానికి కాదు."),
        ("LPG (liquefied petroleum gas) is mainly butane (with some propane). CNG is mainly methane.",
         "LPG లో ప్రధానంగా బ్యుటేన్ (కొంత ప్రొపేన్) ఉంటుంది. CNG లో ప్రధానంగా మీథేన్ ఉంటుంది."),
    ],
    "CE-BIO": [
        ("Mitochondria release energy from food (cellular respiration), so they are called the powerhouse of the cell.",
         "మైటోకాండ్రియా ఆహారం నుండి శక్తిని విడుదల చేస్తాయి (కణ శ్వాసక్రియ), అందుకే వీటిని కణ శక్తి కేంద్రం అంటారు."),
        ("The liver is the largest gland in the body; it makes bile and stores glycogen.",
         "కాలేయం శరీరంలో అతిపెద్ద గ్రంథి; ఇది పైత్యరసాన్ని తయారు చేసి గ్లైకోజెన్‌ను నిల్వ చేస్తుంది."),
        ("Normal body temperature is about 37 °C (98.6 °F).",
         "సాధారణ శరీర ఉష్ణోగ్రత సుమారు 37 °C (98.6 °F)."),
        ("Group O red cells have no A or B antigens, so O blood can be given to people of any group: the universal donor.",
         "O గ్రూప్ ఎర్ర రక్తకణాలపై A, B యాంటిజెన్లు ఉండవు, కాబట్టి ఏ గ్రూప్ వారికైనా ఇవ్వవచ్చు: సార్వత్రిక దాత."),
        ("Group AB blood has no anti-A or anti-B antibodies, so it can receive blood of any group: the universal recipient.",
         "AB గ్రూప్ రక్తంలో anti-A, anti-B ప్రతిరక్షకాలు ఉండవు, కాబట్టి ఏ గ్రూప్ రక్తాన్నైనా స్వీకరించవచ్చు: సార్వత్రిక గ్రహీత."),
        ("Vitamin A is needed for the eye's light-sensitive pigment; its lack causes night blindness.",
         "కంటిలోని కాంతి గ్రాహక వర్ణకానికి విటమిన్ A అవసరం; ఇది లోపిస్తే రేచీకటి వస్తుంది."),
        ("Lack of vitamin C (found in citrus fruits, amla) causes scurvy: bleeding gums and slow healing.",
         "విటమిన్ C (నిమ్మ, ఉసిరి) లోపం వల్ల స్కర్వీ వస్తుంది: చిగుళ్ల నుండి రక్తం, గాయాలు ఆలస్యంగా మానడం."),
        ("Vitamin D helps the body absorb calcium; without it children's bones become soft and bent (rickets).",
         "కాల్షియం శోషణకు విటమిన్ D సహాయపడుతుంది; లోపిస్తే పిల్లల ఎముకలు మెత్తబడి వంగుతాయి (రికెట్స్)."),
        ("Insulin is made by the beta cells of the islets of Langerhans in the pancreas; it lowers blood sugar.",
         "క్లోమం (పాంక్రియాస్) లోని లాంగర్‌హాన్స్ పుటికల బీటా కణాలు ఇన్సులిన్‌ను తయారు చేస్తాయి; ఇది రక్తంలో చక్కెరను తగ్గిస్తుంది."),
        ("An adult has 206 bones; a newborn has about 300, many of which fuse as the child grows.",
         "పెద్దవారిలో 206 ఎముకలు ఉంటాయి; అప్పుడే పుట్టిన శిశువులో సుమారు 300 ఉండి, పెరిగే కొద్దీ కొన్ని కలిసిపోతాయి."),
        ("The skin is the largest organ of the body by area and weight. The liver is the largest internal organ and gland.",
         "వైశాల్యం, బరువు పరంగా చర్మం శరీరంలో అతిపెద్ద అవయవం. కాలేయం అతిపెద్ద అంతర్గత అవయవం, గ్రంథి."),
        ("Red blood cells are made in the red bone marrow of bones.",
         "ఎర్ర రక్తకణాలు ఎముకల లోపలి ఎర్ర ఎముక మజ్జలో తయారవుతాయి."),
        ("Chloroplasts contain chlorophyll, which traps sunlight for photosynthesis.",
         "హరితరేణువులలో పత్రహరితం ఉంటుంది; ఇది కిరణజన్య సంయోగక్రియ కోసం సూర్యకాంతిని గ్రహిస్తుంది."),
        ("Each kidney has about a million nephrons, which filter the blood and form urine.",
         "ప్రతి మూత్రపిండంలో సుమారు పది లక్షల నెఫ్రాన్లు ఉంటాయి; ఇవి రక్తాన్ని వడపోసి మూత్రాన్ని తయారు చేస్తాయి."),
        ("Malaria is caused by the Plasmodium protozoan and spread by the female Anopheles mosquito.",
         "మలేరియా ప్లాస్మోడియం అనే ప్రోటోజోవా వల్ల వస్తుంది; ఆడ అనాఫిలిస్ దోమ దీన్ని వ్యాపింపజేస్తుంది."),
        ("Dengue (a virus) is spread by the Aedes mosquito, which bites in the daytime. Anopheles spreads malaria.",
         "డెంగ్యూ (వైరస్) ను పగటిపూట కుట్టే ఈడిస్ దోమ వ్యాపింపజేస్తుంది. అనాఫిలిస్ మలేరియాను వ్యాపింపజేస్తుంది."),
        ("The stapes (stirrup), in the middle ear, is the smallest bone. The femur (thigh bone) is the longest.",
         "మధ్య చెవిలోని స్టేపిస్ (కర్ణాంతరాస్థి) అతి చిన్న ఎముక. తొడ ఎముక (ఫీమర్) అతి పొడవైనది."),
        ("Haemoglobin has iron at its centre, which binds oxygen. Chlorophyll has magnesium.",
         "హిమోగ్లోబిన్ మధ్యలో ఇనుము ఉంటుంది, అదే ఆక్సిజన్‌ను బంధిస్తుంది. పత్రహరితంలో మెగ్నీషియం ఉంటుంది."),
        ("Normal adult blood pressure is about 120/80 mm Hg (systolic/diastolic).",
         "పెద్దవారి సాధారణ రక్తపోటు సుమారు 120/80 mm Hg (సిస్టోలిక్/డయాస్టోలిక్)."),
        ("The human heart has 4 chambers: 2 atria (upper) and 2 ventricles (lower).",
         "మానవ హృదయంలో 4 గదులు: 2 కర్ణికలు (పైన), 2 జఠరికలు (కింద)."),
        ("Gregor Mendel worked out the laws of inheritance from pea plant experiments, so he is the father of genetics.",
         "బఠాణి మొక్కలపై ప్రయోగాలతో గ్రెగర్ మెండెల్ అనువంశిక సూత్రాలను కనుగొన్నారు; అందుకే జన్యుశాస్త్ర పితామహుడు."),
        ("TB is caused by the bacterium Mycobacterium tuberculosis.",
         "క్షయ (TB) మైకోబాక్టీరియం ట్యూబర్‌క్యులోసిస్ అనే బాక్టీరియా వల్ల వస్తుంది."),
        ("Xylem carries water and minerals up from the roots; phloem carries food from the leaves.",
         "దారువు (జైలమ్) వేర్ల నుండి నీరు, ఖనిజాలను పైకి తీసుకువెళ్తుంది; పోషక కణజాలం (ఫ్లోయమ్) ఆకుల నుండి ఆహారాన్ని తీసుకువెళ్తుంది."),
        ("Alexander Fleming discovered penicillin, the first antibiotic, in 1928.",
         "అలెగ్జాండర్ ఫ్లెమింగ్ 1928 లో మొదటి యాంటీబయాటిక్ అయిన పెన్సిలిన్‌ను కనుగొన్నారు."),
        ("BCG (Bacillus Calmette–Guérin) vaccine is given at birth to protect against tuberculosis.",
         "క్షయ వ్యాధి నుండి రక్షణకు పుట్టినప్పుడే BCG (బాసిల్లస్ కాల్మెట్-గ్యురిన్) టీకా ఇస్తారు."),
        ("White blood cells (leucocytes) fight germs; red cells carry oxygen and platelets help clotting.",
         "తెల్ల రక్తకణాలు (ల్యూకోసైట్లు) సూక్ష్మజీవులతో పోరాడతాయి; ఎర్ర రక్తకణాలు ఆక్సిజన్‌ను తీసుకువెళ్తాయి, ప్లేట్‌లెట్లు రక్తం గడ్డకట్టడానికి సహాయపడతాయి."),
        ("The thyroid needs iodine to make its hormone; lack of iodine makes the gland swell (goitre). Iodised salt prevents it.",
         "థైరాయిడ్ హార్మోన్ తయారీకి అయోడిన్ అవసరం; లోపిస్తే గ్రంథి ఉబ్బుతుంది (గాయిటర్). అయోడైజ్డ్ ఉప్పు దీన్ని నివారిస్తుంది."),
        ("Ornithology (Greek 'ornis' = bird) is the study of birds. Entomology is insects, ichthyology fish.",
         "ఆర్నిథాలజీ (గ్రీకు 'ఆర్నిస్' = పక్షి) పక్షుల అధ్యయనం. ఎంటమాలజీ కీటకాలు, ఇక్తియాలజీ చేపల అధ్యయనం."),
        ("An adult normally has 32 permanent teeth (including 4 wisdom teeth); children have 20 milk teeth.",
         "పెద్దవారికి సాధారణంగా 32 శాశ్వత దంతాలు (4 జ్ఞాన దంతాలతో కలిపి) ఉంటాయి; పిల్లలకు 20 పాల దంతాలు."),
        ("In photosynthesis plants take in CO₂ and water and release oxygen.",
         "కిరణజన్య సంయోగక్రియలో మొక్కలు CO₂, నీటిని తీసుకుని ఆక్సిజన్‌ను విడుదల చేస్తాయి."),
    ],
    "CE-HIS": [
        ("Lothal in Gujarat had a dockyard, showing that the Harappans traded by sea.",
         "గుజరాత్‌లోని లోథాల్‌లో ఓడరేవు (డాక్‌యార్డ్) ఉండేది; హరప్పా ప్రజలు సముద్ర వ్యాపారం చేశారని ఇది చూపుతుంది."),
        ("Chandragupta Maurya, guided by Chanakya, defeated the Nandas and founded the Maurya Empire (about 321 BCE).",
         "చాణక్యుని మార్గదర్శకత్వంలో చంద్రగుప్త మౌర్యుడు నందులను ఓడించి మౌర్య సామ్రాజ్యాన్ని స్థాపించాడు (సుమారు క్రీ.పూ. 321)."),
        ("The huge loss of life in the Kalinga War (261 BCE) made Ashoka give up war and follow Buddhism (Dhamma).",
         "కళింగ యుద్ధంలో (క్రీ.పూ. 261) జరిగిన భారీ ప్రాణనష్టం అశోకుడిని యుద్ధం వదిలి బౌద్ధ ధర్మాన్ని అనుసరించేలా చేసింది."),
        ("Buddha attained enlightenment under the Bodhi tree at Bodh Gaya (Bihar). He gave his first sermon at Sarnath.",
         "బుద్ధుడు బోధ్ గయ (బీహార్) లో బోధి వృక్షం కింద జ్ఞానోదయం పొందాడు. మొదటి ప్రబోధం సారనాథ్‌లో ఇచ్చాడు."),
        ("Vardhamana Mahavira was the 24th and last Tirthankara. Rishabhanatha was the first.",
         "వర్ధమాన మహావీరుడు 24వ, చివరి తీర్థంకరుడు. రుషభనాథుడు మొదటి తీర్థంకరుడు."),
        ("The Gupta period saw great progress in art, science, literature and mathematics, so it is called the Golden Age.",
         "గుప్తుల కాలంలో కళలు, విజ్ఞానం, సాహిత్యం, గణితంలో గొప్ప ప్రగతి జరిగింది, అందుకే స్వర్ణయుగం అంటారు."),
        ("Qutb-ud-din Aibak began the Qutub Minar; his successor Iltutmish completed it.",
         "కుతుబుద్దీన్ ఐబక్ కుతుబ్ మినార్ నిర్మాణం ప్రారంభించాడు; అతని వారసుడు ఇల్టుట్‌మిష్ పూర్తి చేశాడు."),
        ("In 1526 Babur defeated Ibrahim Lodi, the last Delhi Sultan, at Panipat and founded the Mughal Empire.",
         "1526 లో పానిపట్ వద్ద బాబర్ చివరి ఢిల్లీ సుల్తాన్ ఇబ్రహీం లోడీని ఓడించి మొఘల్ సామ్రాజ్యాన్ని స్థాపించాడు."),
        ("Shah Jahan built the Taj Mahal at Agra in memory of his wife Mumtaz Mahal.",
         "షాజహాన్ తన భార్య ముంతాజ్ మహల్ జ్ఞాపకార్థం ఆగ్రాలో తాజ్ మహల్ నిర్మించాడు."),
        ("Krishnadevaraya of the Tuluva dynasty (1509–1529) was the greatest Vijayanagara ruler and a great patron of Telugu.",
         "తుళువ వంశానికి చెందిన శ్రీకృష్ణదేవరాయలు (1509–1529) విజయనగర రాజులలో గొప్పవాడు, తెలుగు సాహిత్యానికి గొప్ప పోషకుడు."),
        ("The Kakatiyas ruled from Orugallu (Warangal), famous for its fort and Thousand Pillar Temple.",
         "కాకతీయులు ఓరుగల్లు (వరంగల్) రాజధానిగా పాలించారు; కోట, వేయి స్తంభాల గుడి ప్రసిద్ధం."),
        ("In 1757 Robert Clive defeated Siraj-ud-Daulah at Plassey, beginning British rule in Bengal.",
         "1757 లో ప్లాసీ వద్ద రాబర్ట్ క్లైవ్ సిరాజ్-ఉద్-దౌలాను ఓడించాడు; బెంగాల్‌లో బ్రిటిష్ పాలన ప్రారంభమైంది."),
        ("The Revolt of 1857 began on 10 May 1857 when sepoys rose at Meerut.",
         "1857 మే 10న మీరట్‌లో సిపాయిలు తిరగబడటంతో 1857 తిరుగుబాటు ప్రారంభమైంది."),
        ("The Indian National Congress was founded in December 1885 at Bombay; W. C. Bonnerjee was its first president.",
         "భారత జాతీయ కాంగ్రెస్ 1885 డిసెంబర్‌లో బొంబాయిలో స్థాపించబడింది; మొదటి అధ్యక్షుడు డబ్ల్యూ. సి. బెనర్జీ."),
        ("A. O. Hume, a retired British civil servant, founded the Indian National Congress in 1885.",
         "పదవీ విరమణ చేసిన బ్రిటిష్ అధికారి ఎ. ఓ. హ్యూమ్ 1885 లో భారత జాతీయ కాంగ్రెస్‌ను స్థాపించారు."),
        ("Viceroy Lord Curzon announced the Partition of Bengal in 1905, which started the Swadeshi Movement.",
         "వైస్రాయ్ లార్డ్ కర్జన్ 1905 లో బెంగాల్ విభజనను ప్రకటించాడు; దీనితో స్వదేశీ ఉద్యమం మొదలైంది."),
        ("On 13 April 1919 General Dyer's troops fired on a peaceful crowd at Jallianwala Bagh, Amritsar.",
         "1919 ఏప్రిల్ 13న అమృత్‌సర్‌లోని జలియన్‌వాలా బాగ్‌లో శాంతియుత సభపై జనరల్ డయ్యర్ సైన్యం కాల్పులు జరిపింది."),
        ("Gandhiji walked from Sabarmati to Dandi in March–April 1930 to break the salt law (Civil Disobedience Movement).",
         "ఉప్పు చట్టాన్ని ఉల్లంఘించడానికి 1930 మార్చి–ఏప్రిల్‌లో గాంధీజీ సబర్మతి నుండి దండి వరకు నడిచారు (శాసనోల్లంఘన ఉద్యమం)."),
        ("The Quit India Movement was launched on 8 August 1942 at Bombay.",
         "క్విట్ ఇండియా ఉద్యమం 1942 ఆగస్టు 8న బొంబాయిలో ప్రారంభమైంది."),
        ("Gandhiji gave the call 'Do or Die' (Karo ya Maro) when launching the Quit India Movement in 1942.",
         "1942 లో క్విట్ ఇండియా ఉద్యమం ప్రారంభిస్తూ గాంధీజీ 'డూ ఆర్ డై' (చేయండి లేదా చావండి) అని పిలుపునిచ్చారు."),
        ("Bal Gangadhar Tilak declared 'Swaraj is my birthright and I shall have it'.",
         "'స్వరాజ్యం నా జన్మహక్కు, దాన్ని సాధించి తీరుతాను' అని బాలగంగాధర తిలక్ ప్రకటించారు."),
        ("Swami Dayananda Saraswati founded the Arya Samaj in 1875 and gave the call 'Go back to the Vedas'.",
         "స్వామి దయానంద సరస్వతి 1875 లో ఆర్య సమాజాన్ని స్థాపించి 'వేదాలకు తిరిగి వెళ్ళండి' అని పిలుపునిచ్చారు."),
        ("Raja Ram Mohan Roy founded the Brahmo Samaj in 1828 and fought against sati.",
         "రాజా రామ్మోహన్ రాయ్ 1828 లో బ్రహ్మ సమాజాన్ని స్థాపించి సతీ సహగమనానికి వ్యతిరేకంగా పోరాడారు."),
        ("Subhas Chandra Bose led the Azad Hind Fauj from 1943 and gave the slogan 'Delhi Chalo'.",
         "సుభాష్ చంద్రబోస్ 1943 నుండి ఆజాద్ హింద్ ఫౌజ్‌కు నాయకత్వం వహించి 'ఢిల్లీ చలో' నినాదం ఇచ్చారు."),
        ("C. Rajagopalachari (Rajaji) was the first and only Indian Governor-General (1948–50). Lord Mountbatten was the first Governor-General of independent India.",
         "సి. రాజగోపాలాచారి (రాజాజీ) మొదటి, ఏకైక భారతీయ గవర్నర్ జనరల్ (1948–50). స్వతంత్ర భారత మొదటి గవర్నర్ జనరల్ లార్డ్ మౌంట్‌బాటన్."),
        ("Lord Dalhousie's Doctrine of Lapse took over states whose ruler died without a natural heir (Satara, Jhansi, Nagpur).",
         "సహజ వారసుడు లేకుండా రాజు మరణిస్తే ఆ రాజ్యాన్ని స్వాధీనం చేసుకునే రాజ్య సంక్రమణ సిద్ధాంతాన్ని లార్డ్ డల్హౌసీ ప్రవేశపెట్టాడు (సతారా, ఝాన్సీ, నాగపూర్)."),
        ("Lord Cornwallis introduced the Permanent Settlement in 1793, fixing land revenue with the zamindars for ever.",
         "లార్డ్ కార్న్‌వాలిస్ 1793 లో శాశ్వత శిస్తు విధానాన్ని ప్రవేశపెట్టాడు; జమీందార్లతో భూమిశిస్తును శాశ్వతంగా నిర్ణయించాడు."),
        ("In February 1922 a mob burnt a police station at Chauri Chaura (UP); Gandhiji called off the movement because it turned violent.",
         "1922 ఫిబ్రవరిలో చౌరీ చౌరా (యూపీ) లో గుంపు పోలీస్ స్టేషన్‌ను తగలబెట్టింది; ఉద్యమం హింసాత్మకంగా మారినందున గాంధీజీ దాన్ని నిలిపివేశారు."),
        ("The Simon Commission arrived in 1928; it had no Indian member, so it was greeted with 'Simon Go Back'.",
         "సైమన్ కమిషన్ 1928 లో భారత్ వచ్చింది; అందులో ఒక్క భారతీయుడూ లేనందున 'సైమన్ గో బ్యాక్' నినాదాలతో వ్యతిరేకించారు."),
        ("Under the Regulating Act of 1773, Warren Hastings became the first Governor-General of Bengal.",
         "1773 రెగ్యులేటింగ్ చట్టం ప్రకారం వారెన్ హేస్టింగ్స్ బెంగాల్ మొదటి గవర్నర్ జనరల్ అయ్యాడు."),
    ],
    "CE-GEO": [
        ("The Ganga, about 2,525 km long, is the longest river flowing in India.",
         "సుమారు 2,525 కి.మీ. పొడవున్న గంగా భారతదేశంలో ప్రవహించే అతి పొడవైన నది."),
        ("Rajasthan is the largest state by area (about 3.42 lakh sq km). Uttar Pradesh is the largest by population.",
         "వైశాల్యంలో రాజస్థాన్ అతిపెద్ద రాష్ట్రం (సుమారు 3.42 లక్షల చ.కి.మీ.). జనాభాలో ఉత్తర ప్రదేశ్ అతిపెద్దది."),
        ("IST is based on 82.5° E longitude, which passes near Mirzapur (Prayagraj); it is 5½ hours ahead of GMT.",
         "IST 82.5° తూర్పు రేఖాంశం ఆధారంగా ఉంటుంది; ఇది మీర్జాపూర్ (ప్రయాగ్‌రాజ్) సమీపంగా వెళ్తుంది. GMT కంటే 5½ గంటలు ముందు."),
        ("The Pacific is the largest and deepest ocean; it covers about a third of the Earth's surface.",
         "పసిఫిక్ అతిపెద్ద, అతి లోతైన మహాసముద్రం; భూ ఉపరితలంలో సుమారు మూడో వంతు ఆక్రమిస్తుంది."),
        ("The Sahara in North Africa is the largest hot desert. (Antarctica is the largest desert overall, but it is cold.)",
         "ఉత్తర ఆఫ్రికాలోని సహారా అతిపెద్ద ఉష్ణ ఎడారి. (మొత్తంగా అతిపెద్ద ఎడారి అంటార్కిటికా, కానీ అది శీతల ఎడారి.)"),
        ("The Nile (about 6,650 km) is generally taken as the longest river in the world.",
         "నైలు నది (సుమారు 6,650 కి.మీ.) ప్రపంచంలో అతి పొడవైన నదిగా పరిగణిస్తారు."),
        ("Black (regur) soil holds moisture well, which suits cotton; it is also called black cotton soil.",
         "నల్ల (రేగడి) నేల తేమను బాగా నిలుపుకుంటుంది, ఇది పత్తికి అనుకూలం; అందుకే నల్ల పత్తి నేల అంటారు."),
        ("Kanyakumari (Cape Comorin) is the southern tip of the mainland. Indira Point (Great Nicobar) is India's southernmost point overall.",
         "కన్యాకుమారి ప్రధాన భూభాగం దక్షిణ కొన. మొత్తం భారతదేశంలో దక్షిణ కొన ఇందిరా పాయింట్ (గ్రేట్ నికోబార్)."),
        ("The narrow Palk Strait lies between Tamil Nadu and Sri Lanka.",
         "ఇరుకైన పాక్ జలసంధి తమిళనాడు, శ్రీలంక మధ్య ఉంది."),
        ("The Godavari is the longest river of peninsular India, so it is called the Dakshina Ganga.",
         "ద్వీపకల్ప భారతదేశంలో అతి పొడవైన నది గోదావరి, అందుకే దీన్ని దక్షిణ గంగ అంటారు."),
        ("Wular Lake in Jammu & Kashmir, fed by the Jhelum, is India's largest freshwater lake.",
         "జీలం నది నీటితో నిండే జమ్మూ కశ్మీర్‌లోని వులార్ సరస్సు భారతదేశంలో అతిపెద్ద మంచినీటి సరస్సు."),
        ("Chilika, India's largest brackish-water (coastal) lagoon, is in Odisha.",
         "భారతదేశంలో అతిపెద్ద ఉప్పునీటి (తీర) సరస్సు చిలికా ఒడిశాలో ఉంది."),
        ("The Western Ghats are called the Sahyadri. The Eastern Ghats are lower and broken.",
         "పశ్చిమ కనుమలను సహ్యాద్రి అంటారు. తూర్పు కనుమలు తక్కువ ఎత్తు, విడివిడిగా ఉంటాయి."),
        ("Canberra is the capital of Australia. Sydney and Melbourne are bigger cities but not the capital.",
         "ఆస్ట్రేలియా రాజధాని కాన్‌బెర్రా. సిడ్నీ, మెల్‌బోర్న్ పెద్ద నగరాలు కానీ రాజధాని కావు."),
        ("The South-West monsoon (June–September) brings about three-quarters of India's rainfall.",
         "నైరుతి రుతుపవనాలు (జూన్–సెప్టెంబర్) భారతదేశ వర్షపాతంలో సుమారు మూడొంతులు తెస్తాయి."),
        ("Australia is the smallest continent. Asia is the largest.",
         "ఆస్ట్రేలియా అతి చిన్న ఖండం. ఆసియా అతిపెద్దది."),
        ("The Radcliffe Line (1947) is the India–Pakistan boundary. The Durand Line is Pakistan–Afghanistan.",
         "రాడ్‌క్లిఫ్ రేఖ (1947) భారత్–పాకిస్తాన్ సరిహద్దు. డ్యూరాండ్ రేఖ పాకిస్తాన్–ఆఫ్ఘనిస్తాన్ సరిహద్దు."),
        ("The McMahon Line marks the India–China boundary in the east (Arunachal Pradesh).",
         "మెక్‌మోహన్ రేఖ తూర్పున (అరుణాచల్ ప్రదేశ్) భారత్–చైనా సరిహద్దు."),
        ("The Krishna rises near Mahabaleshwar in the Western Ghats (Maharashtra) and flows east into the Bay of Bengal.",
         "కృష్ణా నది పశ్చిమ కనుమలలోని మహాబలేశ్వర్ (మహారాష్ట్ర) వద్ద పుట్టి తూర్పుగా ప్రవహించి బంగాళాఖాతంలో కలుస్తుంది."),
        ("The Equator is 0° latitude and divides the Earth into the Northern and Southern Hemispheres. 0° longitude is the Prime Meridian.",
         "భూమధ్యరేఖ 0° అక్షాంశం; ఇది భూమిని ఉత్తర, దక్షిణ అర్ధగోళాలుగా విభజిస్తుంది. 0° రేఖాంశం ప్రధాన యామ్యోత్తర రేఖ."),
        ("Lakshadweep in the Arabian Sea is made of coral islands. Andaman & Nicobar is in the Bay of Bengal.",
         "అరేబియా సముద్రంలోని లక్షద్వీప్ పగడపు దీవులు. అండమాన్ నికోబార్ బంగాళాఖాతంలో ఉన్నాయి."),
        ("The Sundarbans, the world's largest delta, is formed by the Ganga and the Brahmaputra.",
         "ప్రపంచంలో అతిపెద్ద డెల్టా అయిన సుందర్‌బన్స్ గంగా, బ్రహ్మపుత్ర నదులతో ఏర్పడింది."),
        ("Most of the Thar (Great Indian) Desert lies in western Rajasthan.",
         "థార్ (గ్రేట్ ఇండియన్) ఎడారి ఎక్కువ భాగం పశ్చిమ రాజస్థాన్‌లో ఉంది."),
        ("The Hirakud Dam in Odisha, one of the longest dams in the world, is on the Mahanadi.",
         "ప్రపంచంలో పొడవైన ఆనకట్టలలో ఒకటైన ఒడిశాలోని హిరాకుడ్ ఆనకట్ట మహానది పై ఉంది."),
        ("The Bhakra Nangal Dam (Himachal Pradesh / Punjab) is on the Sutlej.",
         "భాక్రా నంగల్ ఆనకట్ట (హిమాచల్ ప్రదేశ్ / పంజాబ్) సట్లెజ్ నదిపై ఉంది."),
        ("Mount Everest (8,849 m) in the Himalayas on the Nepal–China border is the highest peak. K2 is second.",
         "నేపాల్–చైనా సరిహద్దులోని హిమాలయాలలో ఉన్న ఎవరెస్ట్ (8,849 మీ.) ఎత్తైన శిఖరం. K2 రెండవది."),
        ("There are 7 continents: Asia, Africa, North America, South America, Antarctica, Europe and Australia.",
         "7 ఖండాలు: ఆసియా, ఆఫ్రికా, ఉత్తర అమెరికా, దక్షిణ అమెరికా, అంటార్కిటికా, యూరప్, ఆస్ట్రేలియా."),
        ("Mercury is the closest planet to the Sun and also the smallest.",
         "సూర్యుడికి అతి దగ్గరి గ్రహం బుధుడు (మెర్క్యురీ); ఇది అతి చిన్న గ్రహం కూడా."),
        ("The Narmada flows west through a rift valley into the Arabian Sea (Gulf of Khambhat), unlike most peninsular rivers.",
         "చాలా ద్వీపకల్ప నదులకు భిన్నంగా నర్మదా పశ్చిమంగా పగులు లోయ గుండా ప్రవహించి అరేబియా సముద్రంలో (ఖంభాత్ సింధుశాఖ) కలుస్తుంది."),
        ("Gujarat has the longest coastline of any Indian state (about 1,600 km). Andhra Pradesh is second.",
         "భారత రాష్ట్రాలలో గుజరాత్‌కు అతి పొడవైన తీరరేఖ ఉంది (సుమారు 1,600 కి.మీ.). ఆంధ్రప్రదేశ్ రెండవది."),
    ],
    "CE-POL": [
        ("The Constituent Assembly adopted the Constitution on 26 November 1949, now celebrated as Constitution Day.",
         "రాజ్యాంగ పరిషత్ 1949 నవంబర్ 26న రాజ్యాంగాన్ని ఆమోదించింది; ఈ రోజును రాజ్యాంగ దినోత్సవంగా జరుపుకుంటాం."),
        ("The Constitution came into force on 26 January 1950, celebrated as Republic Day.",
         "రాజ్యాంగం 1950 జనవరి 26న అమలులోకి వచ్చింది; ఈ రోజును గణతంత్ర దినోత్సవంగా జరుపుకుంటాం."),
        ("Dr. B. R. Ambedkar chaired the Drafting Committee, so he is called the chief architect of the Constitution.",
         "డా. బి. ఆర్. అంబేద్కర్ ముసాయిదా కమిటీకి అధ్యక్షత వహించారు; అందుకే రాజ్యాంగ ప్రధాన రూపశిల్పి అంటారు."),
        ("Dr. Rajendra Prasad was the permanent President of the Constituent Assembly and later India's first President.",
         "డా. రాజేంద్ర ప్రసాద్ రాజ్యాంగ పరిషత్ శాశ్వత అధ్యక్షుడు, తర్వాత భారతదేశ మొదటి రాష్ట్రపతి."),
        ("Fundamental Rights are in Part III (Articles 12–35).",
         "ప్రాథమిక హక్కులు మూడవ భాగంలో (ప్రకరణలు 12–35) ఉన్నాయి."),
        ("Directive Principles of State Policy are in Part IV (Articles 36–51).",
         "ఆదేశిక సూత్రాలు నాలుగవ భాగంలో (ప్రకరణలు 36–51) ఉన్నాయి."),
        ("The 42nd Amendment (1976) added Fundamental Duties in Part IVA (Article 51A), on the Swaran Singh Committee's advice.",
         "స్వరణ్ సింగ్ కమిటీ సిఫారసుపై 42వ సవరణ (1976) ప్రాథమిక విధులను భాగం IVA (ప్రకరణ 51A) లో చేర్చింది."),
        ("There were 10 duties in 1976; the 86th Amendment (2002) added the 11th, about educating children aged 6–14.",
         "1976 లో 10 విధులు ఉండేవి; 86వ సవరణ (2002) 6–14 ఏళ్ల పిల్లలకు విద్య అందించే 11వ విధిని చేర్చింది."),
        ("Article 21A (added by the 86th Amendment, 2002) gives free and compulsory education to children aged 6–14.",
         "ప్రకరణ 21A (86వ సవరణ, 2002) 6–14 ఏళ్ల పిల్లలకు ఉచిత, నిర్బంధ విద్య హక్కు ఇస్తుంది."),
        ("Article 17 abolishes untouchability and makes its practice an offence.",
         "ప్రకరణ 17 అంటరానితనాన్ని రద్దు చేసి, దాన్ని పాటించడం నేరంగా చేస్తుంది."),
        ("Article 32 (right to go to the Supreme Court to enforce Fundamental Rights) was called the 'heart and soul' by Ambedkar.",
         "ప్రాథమిక హక్కుల రక్షణకు సుప్రీంకోర్టును ఆశ్రయించే హక్కు ఇచ్చే ప్రకరణ 32 ను అంబేద్కర్ 'హృదయం, ఆత్మ' అన్నారు."),
        ("Article 58: a candidate for President must be at least 35 years old.",
         "ప్రకరణ 58: రాష్ట్రపతి అభ్యర్థి వయస్సు కనీసం 35 సంవత్సరాలు ఉండాలి."),
        ("Article 53: the supreme command of the defence forces rests with the President.",
         "ప్రకరణ 53: రక్షణ దళాల సర్వోన్నత అధికారం రాష్ట్రపతిదే."),
        ("Article 64: the Vice-President is the ex-officio Chairman of the Rajya Sabha.",
         "ప్రకరణ 64: ఉపరాష్ట్రపతి రాజ్యసభకు పదవీరీత్యా చైర్మన్."),
        ("Article 109: a Money Bill can be introduced only in the Lok Sabha, with the President's recommendation.",
         "ప్రకరణ 109: ద్రవ్య బిల్లును రాష్ట్రపతి సిఫారసుతో లోక్‌సభలో మాత్రమే ప్రవేశపెట్టాలి."),
        ("Article 83: the Lok Sabha's normal term is 5 years from its first meeting, unless dissolved earlier.",
         "ప్రకరణ 83: ముందే రద్దు చేయకపోతే లోక్‌సభ సాధారణ కాలపరిమితి మొదటి సమావేశం నుండి 5 సంవత్సరాలు."),
        ("Article 155: the President appoints the Governor of each State.",
         "ప్రకరణ 155: ప్రతి రాష్ట్ర గవర్నర్‌ను రాష్ట్రపతి నియమిస్తారు."),
        ("Article 352 covers a National Emergency (war, external aggression or armed rebellion).",
         "యుద్ధం, బాహ్య దురాక్రమణ, సాయుధ తిరుగుబాటు సమయంలో జాతీయ అత్యవసర పరిస్థితి ప్రకరణ 352 కింద ఉంటుంది."),
        ("Article 356 allows President's Rule when a State's constitutional machinery fails.",
         "రాష్ట్రంలో రాజ్యాంగ యంత్రాంగం విఫలమైతే ప్రకరణ 356 కింద రాష్ట్రపతి పాలన విధిస్తారు."),
        ("Article 360 covers a Financial Emergency; it has never been declared.",
         "ఆర్థిక అత్యవసర పరిస్థితి ప్రకరణ 360 కింద ఉంటుంది; దీన్ని ఇప్పటివరకు ఎప్పుడూ ప్రకటించలేదు."),
        ("The 73rd Amendment (1992) gave Panchayati Raj constitutional status (Part IX). The 74th did the same for municipalities.",
         "73వ సవరణ (1992) పంచాయతీరాజ్‌కు రాజ్యాంగ హోదా ఇచ్చింది (భాగం IX). 74వ సవరణ పురపాలక సంస్థలకు అదే చేసింది."),
        ("The 61st Amendment (1988, in force from 1989) lowered the voting age from 21 to 18.",
         "61వ సవరణ (1988, 1989 నుండి అమలు) ఓటు వయస్సును 21 నుండి 18 కి తగ్గించింది."),
        ("The 42nd Amendment (1976) added 'Socialist', 'Secular' and 'Integrity' to the Preamble.",
         "42వ సవరణ (1976) ప్రవేశికలో 'సామ్యవాద', 'లౌకిక', 'సమగ్రత' పదాలను చేర్చింది."),
        ("Supreme Court judges retire at 65; High Court judges at 62.",
         "సుప్రీంకోర్టు న్యాయమూర్తులు 65 ఏళ్లకు, హైకోర్టు న్యాయమూర్తులు 62 ఏళ్లకు పదవీ విరమణ చేస్తారు."),
        ("Article 324 sets up the Election Commission to conduct elections to Parliament, State legislatures and the offices of President and Vice-President.",
         "పార్లమెంట్, శాసనసభలు, రాష్ట్రపతి, ఉపరాష్ట్రపతి ఎన్నికల నిర్వహణకు ప్రకరణ 324 ఎన్నికల సంఘాన్ని ఏర్పాటు చేస్తుంది."),
        ("Fundamental Rights were inspired by the US Bill of Rights.",
         "ప్రాథమిక హక్కులకు అమెరికా హక్కుల పత్రం (బిల్ ఆఫ్ రైట్స్) స్ఫూర్తి."),
        ("The Directive Principles were taken from the Irish Constitution.",
         "ఆదేశిక సూత్రాలను ఐర్లాండ్ రాజ్యాంగం నుండి తీసుకున్నారు."),
        ("The Constitution began with 8 Schedules; amendments have raised it to 12 (the 12th added by the 74th Amendment).",
         "రాజ్యాంగంలో మొదట 8 షెడ్యూళ్లు ఉండేవి; సవరణలతో 12 అయ్యాయి (12వది 74వ సవరణతో)."),
        ("Article 108: the Speaker of the Lok Sabha presides over a joint sitting of Parliament.",
         "ప్రకరణ 108: పార్లమెంట్ ఉభయ సభల సంయుక్త సమావేశానికి లోక్‌సభ స్పీకర్ అధ్యక్షత వహిస్తారు."),
        ("Article 368 gives Parliament the power to amend the Constitution and sets the procedure.",
         "రాజ్యాంగ సవరణ అధికారం, విధానాన్ని ప్రకరణ 368 పార్లమెంట్‌కు ఇస్తుంది."),
    ],
    "CE-ECO": [
        ("The RBI was set up on 1 April 1935 under the RBI Act, 1934.",
         "RBI చట్టం 1934 ప్రకారం 1935 ఏప్రిల్ 1న RBI ఏర్పాటైంది."),
        ("The RBI was nationalised on 1 January 1949.",
         "RBI 1949 జనవరి 1న జాతీయం చేయబడింది."),
        ("NITI Aayog replaced the Planning Commission on 1 January 2015.",
         "2015 జనవరి 1న ప్రణాళికా సంఘం స్థానంలో నీతి ఆయోగ్ ఏర్పాటైంది."),
        ("The Prime Minister is the ex-officio Chairperson of NITI Aayog.",
         "నీతి ఆయోగ్‌కు ప్రధానమంత్రి పదవీరీత్యా అధ్యక్షులు."),
        ("GST (101st Amendment) came into effect on 1 July 2017, replacing many indirect taxes.",
         "GST (101వ సవరణ) 2017 జులై 1 నుండి అమలులోకి వచ్చింది; ఎన్నో పరోక్ష పన్నుల స్థానంలో వచ్చింది."),
        ("Inflation is a sustained rise in the general price level, so money buys less.",
         "సాధారణ ధరల స్థాయి నిరంతరం పెరగడమే ద్రవ్యోల్బణం; దీనివల్ల డబ్బు కొనుగోలు శక్తి తగ్గుతుంది."),
        ("Repo rate is the rate at which the RBI lends short-term money to banks. Reverse repo is the rate at which it borrows from them.",
         "బ్యాంకులకు RBI స్వల్పకాలిక రుణం ఇచ్చే రేటు రెపో రేటు. బ్యాంకుల నుండి RBI తీసుకునే రేటు రివర్స్ రెపో."),
        ("The RBI's central office is in Mumbai (it was first in Kolkata, moved in 1937).",
         "RBI కేంద్ర కార్యాలయం ముంబైలో ఉంది (మొదట కోల్‌కతాలో ఉండి 1937 లో మారింది)."),
        ("The First Five-Year Plan ran from 1951 to 1956 and focused on agriculture.",
         "మొదటి పంచవర్ష ప్రణాళిక 1951–1956; వ్యవసాయంపై దృష్టి పెట్టింది."),
        ("M. S. Swaminathan led the Green Revolution in India with high-yielding wheat and rice. (Norman Borlaug is its father worldwide.)",
         "అధిక దిగుబడి గోధుమ, వరి వంగడాలతో భారత హరిత విప్లవానికి ఎం. ఎస్. స్వామినాథన్ నాయకత్వం వహించారు. (ప్రపంచ హరిత విప్లవ పితామహుడు నార్మన్ బోర్లాగ్.)"),
        ("The White Revolution (Operation Flood, led by Verghese Kurien) increased milk production.",
         "శ్వేత విప్లవం (ఆపరేషన్ ఫ్లడ్, వర్గీస్ కురియన్ నాయకత్వం) పాల ఉత్పత్తిని పెంచింది."),
        ("The Blue Revolution is about fish production (fisheries and aquaculture).",
         "నీలి విప్లవం చేపల ఉత్పత్తికి (మత్స్య పరిశ్రమ, ఆక్వాకల్చర్) సంబంధించినది."),
        ("The RBI issues all currency notes except the ₹1 note, which the Ministry of Finance issues.",
         "₹1 నోటు తప్ప అన్ని నోట్లను RBI జారీ చేస్తుంది; ₹1 నోటును ఆర్థిక మంత్రిత్వ శాఖ జారీ చేస్తుంది."),
        ("GDP is Gross Domestic Product: the value of all final goods and services produced within a country in a year.",
         "GDP అంటే స్థూల దేశీయోత్పత్తి: ఒక సంవత్సరంలో దేశంలో ఉత్పత్తి అయిన అన్ని తుది వస్తు సేవల విలువ."),
        ("NABARD (1982) is the apex bank for agriculture and rural development credit.",
         "NABARD (1982) వ్యవసాయ, గ్రామీణాభివృద్ధి రుణాలకు అత్యున్నత బ్యాంకు."),
        ("SEBI (1992) regulates the securities (stock) market and protects investors.",
         "SEBI (1992) సెక్యూరిటీల (స్టాక్) మార్కెట్‌ను నియంత్రించి పెట్టుబడిదారులను రక్షిస్తుంది."),
        ("On 19 July 1969, 14 major banks were nationalised under Indira Gandhi. Six more followed in 1980.",
         "1969 జులై 19న ఇందిరా గాంధీ హయాంలో 14 ప్రధాన బ్యాంకులను జాతీయం చేశారు. 1980 లో మరో ఆరు."),
        ("India's financial year runs from 1 April to 31 March.",
         "భారత ఆర్థిక సంవత్సరం ఏప్రిల్ 1 నుండి మార్చి 31 వరకు."),
        ("A direct tax is paid by the person it is levied on, like income tax. GST and customs duty are indirect taxes.",
         "ఎవరిపై విధిస్తారో వారే చెల్లించేది ప్రత్యక్ష పన్ను, ఉదా: ఆదాయపు పన్ను. GST, కస్టమ్స్ సుంకం పరోక్ష పన్నులు."),
        ("MGNREGA (2005) guarantees 100 days of wage work a year to every rural household that asks for it.",
         "MGNREGA (2005) అడిగిన ప్రతి గ్రామీణ కుటుంబానికి సంవత్సరానికి 100 రోజుల కూలి పని హామీ ఇస్తుంది."),
        ("Article 112 requires the Annual Financial Statement (the Union Budget) to be laid before Parliament.",
         "వార్షిక ఆర్థిక నివేదిక (కేంద్ర బడ్జెట్) ను పార్లమెంట్ ముందు ఉంచాలని ప్రకరణ 112 చెబుతుంది."),
        ("C. D. Deshmukh became the first Indian Governor of the RBI in 1943.",
         "సి. డి. దేశ్‌ముఖ్ 1943 లో RBI మొదటి భారతీయ గవర్నర్ అయ్యారు."),
        ("The old ₹500 and ₹1000 notes were withdrawn on 8 November 2016.",
         "పాత ₹500, ₹1000 నోట్లను 2016 నవంబర్ 8న రద్దు చేశారు."),
        ("PM Jan Dhan Yojana (2014) aims at a bank account for every household (financial inclusion).",
         "ప్రధానమంత్రి జన్ ధన్ యోజన (2014) ప్రతి కుటుంబానికి బ్యాంకు ఖాతా లక్ష్యంగా పెట్టుకుంది (ఆర్థిక సమ్మిళితం)."),
        ("Agriculture and allied activities still employ the largest share of India's workers (over 40%).",
         "భారత కార్మికులలో అత్యధిక భాగం (40% పైగా) ఇప్పటికీ వ్యవసాయం, అనుబంధ రంగాలలోనే ఉన్నారు."),
    ],
    "CE-GK": [
        ("The Bengal tiger is India's national animal (since 1973).",
         "బెంగాల్ పులి భారత జాతీయ జంతువు (1973 నుండి)."),
        ("The Indian peacock (peafowl) is the national bird.",
         "నెమలి భారత జాతీయ పక్షి."),
        ("'Vande Mataram' is from Bankim Chandra Chatterjee's novel 'Anandamath'.",
         "'వందే మాతరం' బంకిం చంద్ర ఛటర్జీ నవల 'ఆనంద్‌మఠ్' లోనిది."),
        ("Rabindranath Tagore wrote 'Jana Gana Mana'; he also wrote Bangladesh's anthem.",
         "'జన గణ మన' ను రవీంద్రనాథ్ ఠాగూర్ రాశారు; బంగ్లాదేశ్ జాతీయ గీతం కూడా ఆయనదే."),
        ("Rakesh Sharma flew to space on Soyuz T-11 in 1984.",
         "రాకేశ్ శర్మ 1984 లో సోయుజ్ T-11 లో అంతరిక్షానికి వెళ్లారు."),
        ("The Bharat Ratna is India's highest civilian award, followed by the Padma Vibhushan.",
         "భారతరత్న భారతదేశ అత్యున్నత పౌర పురస్కారం; తర్వాత పద్మవిభూషణ్."),
        ("The Dronacharya Award honours outstanding sports coaches; the Arjuna Award is for sportspersons.",
         "ద్రోణాచార్య అవార్డు అత్యుత్తమ క్రీడా శిక్షకులకు; అర్జున అవార్డు క్రీడాకారులకు."),
        ("Checkmate ends a chess game: the king is attacked and cannot escape.",
         "చెక్‌మేట్‌తో చదరంగం ఆట ముగుస్తుంది: రాజుపై దాడి జరిగి తప్పించుకునే దారి ఉండదు."),
        ("The Summer (and Winter) Olympics are each held once every 4 years.",
         "వేసవి (మరియు శీతాకాల) ఒలింపిక్స్ ఒక్కొక్కటి 4 సంవత్సరాలకు ఒకసారి జరుగుతాయి."),
        ("29 August is hockey legend Major Dhyan Chand's birthday, celebrated as National Sports Day.",
         "ఆగస్టు 29 హాకీ దిగ్గజం మేజర్ ధ్యాన్‌చంద్ జయంతి; జాతీయ క్రీడా దినోత్సవంగా జరుపుకుంటాం."),
        ("World Environment Day is on 5 June every year (UN, since 1974).",
         "ప్రపంచ పర్యావరణ దినోత్సవం ప్రతి సంవత్సరం జూన్ 5 (ఐక్యరాజ్యసమితి, 1974 నుండి)."),
        ("5 September is Dr. S. Radhakrishnan's birthday, celebrated as Teachers' Day.",
         "సెప్టెంబర్ 5 డా. సర్వేపల్లి రాధాకృష్ణన్ జయంతి; ఉపాధ్యాయ దినోత్సవంగా జరుపుకుంటాం."),
        ("12 January is Swami Vivekananda's birthday, celebrated as National Youth Day.",
         "జనవరి 12 స్వామి వివేకానంద జయంతి; జాతీయ యువజన దినోత్సవంగా జరుపుకుంటాం."),
        ("The United Nations headquarters is in New York, USA.",
         "ఐక్యరాజ్యసమితి ప్రధాన కార్యాలయం అమెరికాలోని న్యూయార్క్‌లో ఉంది."),
        ("ISRO's headquarters is in Bengaluru; its launch pad is at Sriharikota.",
         "ఇస్రో ప్రధాన కార్యాలయం బెంగళూరులో; ప్రయోగ కేంద్రం శ్రీహరికోటలో ఉంది."),
        ("Iron oxide (rust) on its surface makes Mars look red.",
         "ఉపరితలంపై ఉన్న ఐరన్ ఆక్సైడ్ (తుప్పు) వల్ల అంగారకుడు ఎర్రగా కనిపిస్తాడు."),
        ("Jupiter is the largest planet; more than 1,300 Earths could fit inside it.",
         "బృహస్పతి అతిపెద్ద గ్రహం; దానిలో 1,300 కు పైగా భూములు పట్టగలవు."),
        ("Jawaharlal Nehru wrote 'The Discovery of India' in Ahmednagar Fort prison (1942–46).",
         "జవహర్‌లాల్ నెహ్రూ అహ్మద్‌నగర్ కోట జైలులో (1942–46) 'ది డిస్కవరీ ఆఫ్ ఇండియా' రాశారు."),
        ("'Wings of Fire' is Dr. A. P. J. Abdul Kalam's autobiography.",
         "'వింగ్స్ ఆఫ్ ఫైర్' డా. ఎ. పి. జె. అబ్దుల్ కలాం ఆత్మకథ."),
        ("Japan's currency is the yen. Yuan is China's, won is Korea's.",
         "జపాన్ కరెన్సీ యెన్. యువాన్ చైనాది, వోన్ కొరియాది."),
        ("WHO (1948) has its headquarters in Geneva, Switzerland.",
         "WHO (1948) ప్రధాన కార్యాలయం స్విట్జర్లాండ్‌లోని జెనీవాలో ఉంది."),
        ("Tenzing Norgay and Edmund Hillary reached the top of Everest on 29 May 1953.",
         "టెన్జింగ్ నార్గే, ఎడ్మండ్ హిల్లరీ 1953 మే 29న ఎవరెస్ట్ శిఖరాన్ని చేరుకున్నారు."),
        ("Indira Gandhi became India's first (and so far only) woman Prime Minister in 1966.",
         "ఇందిరా గాంధీ 1966 లో భారతదేశ మొదటి (ఇప్పటివరకు ఏకైక) మహిళా ప్రధానమంత్రి అయ్యారు."),
        ("The Statue of Unity (182 m, Gujarat) honours Sardar Vallabhbhai Patel, who united the princely states.",
         "సంస్థానాలను ఏకం చేసిన సర్దార్ వల్లభ్‌భాయ్ పటేల్ గౌరవార్థం స్టాచ్యూ ఆఫ్ యూనిటీ (182 మీ., గుజరాత్) నిర్మించారు."),
        ("The Gateway of India stands on the waterfront in Mumbai (built 1924).",
         "గేట్‌వే ఆఫ్ ఇండియా ముంబై సముద్ర తీరంలో ఉంది (1924 లో నిర్మాణం)."),
        ("Bihu is the main festival of Assam, marking the farming seasons.",
         "బిహు అస్సాం ప్రధాన పండుగ; వ్యవసాయ రుతువులను సూచిస్తుంది."),
        ("A football team has 11 players on the field, including the goalkeeper.",
         "ఫుట్‌బాల్ జట్టులో గోల్‌కీపర్‌తో కలిపి మైదానంలో 11 మంది ఆటగాళ్లు ఉంటారు."),
        ("Kalpana Chawla flew on the Space Shuttle Columbia in 1997, the first woman of Indian origin in space.",
         "కల్పనా చావ్లా 1997 లో స్పేస్ షటిల్ కొలంబియాలో ప్రయాణించారు; అంతరిక్షంలోకి వెళ్లిన మొదటి భారత సంతతి మహిళ."),
        ("Chandrayaan-3's Vikram lander touched down near the Moon's south pole on 23 August 2023 (now National Space Day).",
         "చంద్రయాన్-3 విక్రమ్ ల్యాండర్ 2023 ఆగస్టు 23న చంద్రుని దక్షిణ ధ్రువం సమీపంలో దిగింది (ఇప్పుడు జాతీయ అంతరిక్ష దినోత్సవం)."),
        ("The lotus is India's national flower.",
         "తామర పువ్వు భారత జాతీయ పుష్పం."),
    ],
    "CE-AP": [
        ("Andhra State was formed on 1 October 1953 from the Telugu districts of Madras State.",
         "మద్రాసు రాష్ట్రంలోని తెలుగు జిల్లాలతో 1953 అక్టోబర్ 1న ఆంధ్ర రాష్ట్రం ఏర్పడింది."),
        ("Kurnool was the capital of Andhra State from 1953 until 1956.",
         "1953 నుండి 1956 వరకు ఆంధ్ర రాష్ట్ర రాజధాని కర్నూలు."),
        ("Potti Sriramulu died on 15 December 1952 after a 58-day fast for a separate Andhra State, which led to its formation.",
         "ప్రత్యేక ఆంధ్ర రాష్ట్రం కోసం 58 రోజులు నిరాహార దీక్ష చేసి పొట్టి శ్రీరాములు 1952 డిసెంబర్ 15న మరణించారు; దీనితో రాష్ట్రం ఏర్పడింది."),
        ("Andhra Pradesh was formed on 1 November 1956 by joining Andhra State with the Telugu areas of Hyderabad State.",
         "ఆంధ్ర రాష్ట్రాన్ని హైదరాబాద్ రాష్ట్రంలోని తెలుగు ప్రాంతాలతో కలిపి 1956 నవంబర్ 1న ఆంధ్రప్రదేశ్ ఏర్పడింది."),
        ("Telangana became India's 29th state on 2 June 2014.",
         "2014 జూన్ 2న తెలంగాణ భారతదేశ 29వ రాష్ట్రంగా ఏర్పడింది."),
        ("Tanguturi Prakasam ('Andhra Kesari') was the first Chief Minister of Andhra State.",
         "టంగుటూరి ప్రకాశం ('ఆంధ్ర కేసరి') ఆంధ్ర రాష్ట్ర మొదటి ముఖ్యమంత్రి."),
        ("Neelam Sanjiva Reddy was the first CM of Andhra Pradesh (1956) and later President of India.",
         "నీలం సంజీవ రెడ్డి ఆంధ్రప్రదేశ్ మొదటి ముఖ్యమంత్రి (1956), తర్వాత భారత రాష్ట్రపతి."),
        ("The Amaravati Stupa on the Krishna is a famous Buddhist monument of the Satavahana period.",
         "కృష్ణా తీరంలోని అమరావతి స్తూపం శాతవాహనుల కాలం నాటి ప్రసిద్ధ బౌద్ధ కట్టడం."),
        ("Rudrama Devi ruled the Kakatiya kingdom from Warangal in the 13th century; Marco Polo praised her rule.",
         "13వ శతాబ్దంలో రుద్రమదేవి వరంగల్ నుండి కాకతీయ రాజ్యాన్ని పాలించింది; మార్కో పోలో ఆమె పాలనను ప్రశంసించాడు."),
        ("The Godavari is the longest river flowing through Andhra Pradesh.",
         "ఆంధ్రప్రదేశ్ గుండా ప్రవహించే అతి పొడవైన నది గోదావరి."),
        ("Tirumala is on the Seshachalam Hills (part of the Eastern Ghats), whose seven peaks are the 'Saptagiri'.",
         "తిరుమల తూర్పు కనుమలలో భాగమైన శేషాచలం కొండలపై ఉంది; వాటి ఏడు శిఖరాలే 'సప్తగిరులు'."),
        ("On 4 April 2022 the 13 districts of Andhra Pradesh were reorganised into 26.",
         "2022 ఏప్రిల్ 4న ఆంధ్రప్రదేశ్‌లోని 13 జిల్లాలను 26 జిల్లాలుగా పునర్వ్యవస్థీకరించారు."),
        ("Horsley Hills (Annamayya district) is named after W. D. Horsley, a British collector.",
         "హార్స్‌లీ హిల్స్ (అన్నమయ్య జిల్లా) కు బ్రిటిష్ కలెక్టర్ డబ్ల్యూ. డి. హార్స్‌లీ పేరు పెట్టారు."),
        ("Kolleru, one of India's largest freshwater lakes, lies between the Godavari and Krishna deltas.",
         "భారతదేశంలోని పెద్ద మంచినీటి సరస్సులలో ఒకటైన కొల్లేరు గోదావరి, కృష్ణా డెల్టాల మధ్య ఉంది."),
        ("Pulicat Lake lies on the Andhra Pradesh–Tamil Nadu border; Sriharikota island separates it from the sea.",
         "పులికాట్ సరస్సు ఆంధ్రప్రదేశ్–తమిళనాడు సరిహద్దులో ఉంది; శ్రీహరికోట దీవి దాన్ని సముద్రం నుండి వేరు చేస్తుంది."),
        ("ISRO's Satish Dhawan Space Centre, India's main launch site, is at Sriharikota (Tirupati district).",
         "భారతదేశ ప్రధాన ప్రయోగ కేంద్రమైన ఇస్రో సతీష్ ధావన్ అంతరిక్ష కేంద్రం శ్రీహరికోట (తిరుపతి జిల్లా) లో ఉంది."),
        ("Polavaram, a national project, is on the Godavari in Eluru district.",
         "జాతీయ ప్రాజెక్టు అయిన పోలవరం ఏలూరు జిల్లాలో గోదావరి నదిపై నిర్మిస్తున్నారు."),
        ("The Srisailam Dam (Nandyal district) is on the Krishna.",
         "శ్రీశైలం ఆనకట్ట (నంద్యాల జిల్లా) కృష్ణా నదిపై ఉంది."),
        ("Alluri Sitarama Raju led the tribal Rampa Rebellion (1922–24) against the British in the Eastern Ghats.",
         "అల్లూరి సీతారామరాజు తూర్పు కనుమలలో బ్రిటిష్‌వారికి వ్యతిరేకంగా గిరిజన రంప తిరుగుబాటుకు (1922–24) నాయకత్వం వహించారు."),
        ("The blackbuck (Krishna Jinka) is Andhra Pradesh's state animal.",
         "కృష్ణ జింక ఆంధ్రప్రదేశ్ రాష్ట్ర జంతువు."),
        ("The neem tree (Vepa) is Andhra Pradesh's state tree.",
         "వేప చెట్టు ఆంధ్రప్రదేశ్ రాష్ట్ర వృక్షం."),
        ("The rose-ringed parakeet (Rama Chiluka) is Andhra Pradesh's state bird.",
         "రామచిలుక ఆంధ్రప్రదేశ్ రాష్ట్ర పక్షి."),
        ("Kuchipudi is named after Kuchipudi village in Krishna district, Andhra Pradesh.",
         "కూచిపూడి నృత్యానికి ఆంధ్రప్రదేశ్‌లోని కృష్ణా జిల్లా కూచిపూడి గ్రామం పేరు వచ్చింది."),
        ("One pillar at the Veerabhadra temple in Lepakshi does not fully touch the floor: the famous hanging pillar.",
         "లేపాక్షి వీరభద్ర ఆలయంలో ఒక స్తంభం నేలను పూర్తిగా తాకదు: ఇదే ప్రసిద్ధ వేలాడే స్తంభం."),
        ("The Pennar river cuts a deep gorge at Gandikota (Kadapa district), called the Grand Canyon of India.",
         "గండికోట (కడప జిల్లా) వద్ద పెన్నా నది లోతైన లోయను ఏర్పరిచింది; దీన్ని భారత గ్రాండ్ కాన్యన్ అంటారు."),
        ("Araku Valley (Alluri Sitharama Raju district) is in the Eastern Ghats.",
         "అరకు లోయ (అల్లూరి సీతారామరాజు జిల్లా) తూర్పు కనుమలలో ఉంది."),
        ("Andhra University (1926) is in Visakhapatnam.",
         "ఆంధ్ర విశ్వవిద్యాలయం (1926) విశాఖపట్నంలో ఉంది."),
        ("Nagarjuna Sagar, one of the largest masonry dams in the world, is on the Krishna.",
         "ప్రపంచంలోని పెద్ద రాతి ఆనకట్టలలో ఒకటైన నాగార్జున సాగర్ కృష్ణా నదిపై ఉంది."),
        ("The Eastern Chalukyas ruled from Vengi (near Eluru) from the 7th century.",
         "తూర్పు చాళుక్యులు 7వ శతాబ్దం నుండి వేంగి (ఏలూరు సమీపం) రాజధానిగా పాలించారు."),
        ("Sri Krishnadevaraya wrote 'Amuktamalyada', one of the Pancha Kavyas of Telugu.",
         "తెలుగు పంచ కావ్యాలలో ఒకటైన 'ఆముక్తమాల్యద' ను శ్రీకృష్ణదేవరాయలు రచించారు."),
    ],
    "CE-RLY": [
        ("India's first passenger train ran 34 km from Bori Bunder (Bombay) to Thane on 16 April 1853.",
         "భారతదేశ మొదటి ప్రయాణికుల రైలు 1853 ఏప్రిల్ 16న బోరి బందర్ (బొంబాయి) నుండి థానే వరకు 34 కి.మీ. నడిచింది."),
        ("The Railway Board works from Rail Bhavan, New Delhi.",
         "రైల్వే బోర్డు న్యూఢిల్లీలోని రైల్ భవన్ నుండి పనిచేస్తుంది."),
        ("The first Vande Bharat Express ran between New Delhi and Varanasi from February 2019.",
         "మొదటి వందే భారత్ ఎక్స్‌ప్రెస్ 2019 ఫిబ్రవరి నుండి న్యూఢిల్లీ–వారణాసి మధ్య నడిచింది."),
        ("The Integral Coach Factory is at Perambur, Chennai; it built the Vande Bharat trains.",
         "ఇంటిగ్రల్ కోచ్ ఫ్యాక్టరీ చెన్నైలోని పెరంబూర్‌లో ఉంది; వందే భారత్ రైళ్లను ఇక్కడే తయారు చేశారు."),
        ("Chittaranjan Locomotive Works is in Chittaranjan, West Bengal; it makes electric locomotives.",
         "చిత్తరంజన్ లోకోమోటివ్ వర్క్స్ పశ్చిమ బెంగాల్‌లోని చిత్తరంజన్‌లో ఉంది; విద్యుత్ ఇంజిన్లను తయారు చేస్తుంది."),
        ("The Konkan Railway runs along the western coast, from Roha (Maharashtra) to Thokur near Mangaluru.",
         "కొంకణ్ రైల్వే పశ్చిమ తీరం వెంబడి రోహా (మహారాష్ట్ర) నుండి మంగళూరు సమీపంలోని థోకూర్ వరకు నడుస్తుంది."),
        ("Broad gauge is 1676 mm (5 ft 6 in). Metre gauge is 1000 mm and narrow gauge 762 or 610 mm.",
         "బ్రాడ్ గేజ్ 1676 మి.మీ. (5 అ. 6 అం.). మీటర్ గేజ్ 1000 మి.మీ., నారో గేజ్ 762 లేదా 610 మి.మీ."),
        ("The Darjeeling Himalayan Railway ('Toy Train') became a UNESCO World Heritage Site in 1999.",
         "డార్జిలింగ్ హిమాలయన్ రైల్వే ('టాయ్ ట్రైన్') 1999 లో యునెస్కో ప్రపంచ వారసత్వ ప్రదేశం అయింది."),
        ("Bholu, an elephant in a guard's uniform, has been the Indian Railways mascot since 2003.",
         "గార్డ్ దుస్తులలోని ఏనుగు 'భోలు' 2003 నుండి భారతీయ రైల్వే మస్కట్."),
        ("RRB means Railway Recruitment Board; it holds exams for railway jobs.",
         "RRB అంటే రైల్వే రిక్రూట్‌మెంట్ బోర్డు; రైల్వే ఉద్యోగాలకు పరీక్షలు నిర్వహిస్తుంది."),
        ("IRCTC handles online ticket booking, catering on trains and rail tourism.",
         "IRCTC ఆన్‌లైన్ టికెట్ బుకింగ్, రైళ్లలో ఆహార సరఫరా, రైల్ పర్యాటకాన్ని నిర్వహిస్తుంది."),
        ("From 2017 the separate Railway Budget was merged into the Union Budget.",
         "2017 నుండి ప్రత్యేక రైల్వే బడ్జెట్‌ను కేంద్ర బడ్జెట్‌లో కలిపారు."),
        ("South Central Railway's headquarters is at Rail Nilayam, Secunderabad.",
         "దక్షిణ మధ్య రైల్వే ప్రధాన కార్యాలయం సికింద్రాబాద్‌లోని రైల్ నిలయం."),
        ("East Coast Railway's headquarters is in Bhubaneswar, Odisha.",
         "తూర్పు కోస్తా రైల్వే ప్రధాన కార్యాలయం ఒడిశాలోని భువనేశ్వర్."),
        ("The Rail Coach Factory is at Kapurthala, Punjab.",
         "రైల్ కోచ్ ఫ్యాక్టరీ పంజాబ్‌లోని కపుర్తలాలో ఉంది."),
        ("Kavach is India's own automatic train protection system; it applies the brakes to prevent collisions.",
         "కవచ్ భారతదేశం స్వయంగా తయారు చేసిన ఆటోమేటిక్ రైలు రక్షణ వ్యవస్థ; ప్రమాదాలను నివారించడానికి బ్రేకులు వేస్తుంది."),
        ("Banaras Locomotive Works (earlier Diesel Locomotive Works) is in Varanasi.",
         "బనారస్ లోకోమోటివ్ వర్క్స్ (ఇంతకు ముందు డీజిల్ లోకోమోటివ్ వర్క్స్) వారణాసిలో ఉంది."),
        ("CPU stands for Central Processing Unit, the part that carries out instructions.",
         "CPU అంటే సెంట్రల్ ప్రాసెసింగ్ యూనిట్; సూచనలను అమలు చేసే భాగం."),
        ("1 byte = 8 bits; 1 kilobyte = 1024 bytes.",
         "1 బైట్ = 8 బిట్లు; 1 కిలోబైట్ = 1024 బైట్లు."),
        ("A keyboard sends data into the computer, so it is an input device. Monitors, printers and speakers are output devices.",
         "కీబోర్డ్ కంప్యూటర్‌లోకి సమాచారం పంపుతుంది, కాబట్టి ఇది ఇన్‌పుట్ పరికరం. మానిటర్, ప్రింటర్, స్పీకర్ అవుట్‌పుట్ పరికరాలు."),
        ("RAM is volatile: its data is lost when power is switched off. ROM keeps its data.",
         "RAM అస్థిర (వోలటైల్) మెమరీ: విద్యుత్ ఆపితే సమాచారం పోతుంది. ROM సమాచారాన్ని నిలుపుకుంటుంది."),
        ("Ctrl + C copies, Ctrl + X cuts and Ctrl + V pastes.",
         "Ctrl + C కాపీ, Ctrl + X కట్, Ctrl + V పేస్ట్ చేస్తాయి."),
        ("Ohm's law: V = I × R (voltage = current × resistance).",
         "ఓమ్ నియమం: V = I × R (వోల్టేజ్ = విద్యుత్ ప్రవాహం × నిరోధం)."),
        ("Electric charge is measured in coulombs (C). 1 coulomb = 1 ampere × 1 second.",
         "విద్యుత్ ఆవేశాన్ని కూలుంబ్ (C) లలో కొలుస్తారు. 1 కూలుంబ్ = 1 ఆంపియర్ × 1 సెకను."),
        ("A transformer works by a changing magnetic field, which only alternating current produces; it does not work on DC.",
         "మారుతున్న అయస్కాంత క్షేత్రంతో ట్రాన్స్‌ఫార్మర్ పనిచేస్తుంది; అది AC తోనే ఏర్పడుతుంది, DC తో పనిచేయదు."),
        ("Copper conducts electricity very well and is cheap, so it is used in wires. (Silver is slightly better but costly.)",
         "రాగి విద్యుత్తును బాగా ప్రవహింపజేస్తుంది, చౌకైనది, అందుకే తీగలలో వాడతారు. (వెండి కొంచెం మెరుగు కానీ ఖరీదైనది.)"),
        ("A fuse wire must melt quickly when too much current flows, so it needs a low melting point.",
         "ఎక్కువ విద్యుత్ ప్రవహించినప్పుడు ఫ్యూజ్ తీగ త్వరగా కరగాలి, కాబట్టి దాని ద్రవీభవన స్థానం తక్కువగా ఉండాలి."),
        ("Indian Railways carries crores of people and goods across the country, so it is called the lifeline of the nation.",
         "భారతీయ రైల్వే దేశవ్యాప్తంగా కోట్లాది మందిని, సరుకులను తరలిస్తుంది, అందుకే దేశ జీవనాడి అంటారు."),
        ("A voltmeter measures potential difference and is connected in parallel. An ammeter measures current.",
         "వోల్ట్‌మీటర్ పొటెన్షియల్ భేదాన్ని కొలుస్తుంది, సమాంతరంగా కలుపుతారు. అమ్మీటర్ విద్యుత్ ప్రవాహాన్ని కొలుస్తుంది."),
        ("The CPU processes all instructions and controls the other parts, so it is called the brain of the computer.",
         "CPU అన్ని సూచనలను అమలు చేసి ఇతర భాగాలను నియంత్రిస్తుంది, అందుకే కంప్యూటర్ మెదడు అంటారు."),
    ],
    "CE-ENG": [
        ("'Brave' means not afraid; 'courageous' means the same.",
         "'Brave' అంటే భయం లేని; 'Courageous' కూడా అదే అర్థం (ధైర్యవంతుడు)."),
        ("'Ancient' means very old; its opposite is 'modern' (new, of today).",
         "'Ancient' అంటే చాలా పురాతనమైన; దాని వ్యతిరేకం 'Modern' (ఆధునిక)."),
        ("'Commence' means to begin or start.",
         "'Commence' అంటే ప్రారంభించు (Begin)."),
        ("The opposite of 'victory' (winning) is 'defeat' (losing).",
         "'Victory' (గెలుపు) కి వ్యతిరేకం 'Defeat' (ఓటమి)."),
        ("A daily habit takes the simple present; with 'she' (third person singular) the verb adds -es: 'goes'.",
         "రోజువారీ అలవాటుకు సాధారణ వర్తమాన కాలం వాడతాం; 'she' (ప్రథమ పురుష ఏకవచనం) తో క్రియకు -es చేరుతుంది: 'goes'."),
        ("'Since' is used with a point in time (2015); 'for' is used with a length of time (for 8 years).",
         "కాలంలో ఒక బిందువుతో (2015) 'since' వాడతాం; కాల వ్యవధితో (for 8 years) 'for' వాడతాం."),
        ("We say 'in the east' for directions. ('from' is wrong here: the sun rises in the east.)",
         "దిశలకు 'in the east' అంటాం. (సూర్యుడు తూర్పున ఉదయిస్తాడు: The sun rises in the east.)"),
        ("'Necessary' has one c and double s: n-e-c-e-s-s-a-r-y.",
         "'Necessary' లో ఒక c, రెండు s లు ఉంటాయి: n-e-c-e-s-s-a-r-y."),
        ("'Government' keeps the n before -ment: g-o-v-e-r-n-m-e-n-t.",
         "'Government' లో -ment ముందు n ఉంటుంది: g-o-v-e-r-n-m-e-n-t."),
        ("'Illiterate' means unable to read or write ('il-' = not + 'literate').",
         "'Illiterate' అంటే చదవడం, రాయడం రాని వ్యక్తి ('il-' = కాదు + 'literate')."),
        ("A 'patriot' is a person who loves and supports his or her country.",
         "తన దేశాన్ని ప్రేమించి, దానికి మద్దతిచ్చే వ్యక్తి 'Patriot' (దేశభక్తుడు)."),
        ("An 'aviary' is a large cage or enclosure for birds (Latin 'avis' = bird).",
         "పక్షులను ఉంచే పెద్ద పంజరం లేదా ఆవరణ 'Aviary' (లాటిన్ 'avis' = పక్షి)."),
        ("'Child' has an irregular plural: 'children'.",
         "'Child' బహువచనం క్రమరహితం: 'Children'."),
        ("'Write' is irregular: write – wrote – written.",
         "'Write' క్రమరహిత క్రియ: write – wrote – written."),
        ("With 'neither … nor', the verb agrees with the nearer subject, 'I', so 'am'.",
         "'neither … nor' లో క్రియ దగ్గరగా ఉన్న కర్తతో ఏకీభవిస్తుంది; ఇక్కడ 'I', కాబట్టి 'am'."),
        ("'Honest' begins with a silent h, so it starts with a vowel sound and takes 'an'.",
         "'Honest' లో h ఉచ్చరించబడదు, అచ్చు శబ్దంతో మొదలవుతుంది కాబట్టి 'an' వాడతాం."),
        ("'A piece of cake' means something very easy to do.",
         "'A piece of cake' అంటే చాలా సులభమైన పని."),
        ("'Break the ice' means to start a conversation and make people feel relaxed.",
         "'Break the ice' అంటే సంభాషణ మొదలుపెట్టి అందరినీ తేలికపరచడం."),
        ("Passive of simple present: object + is/am/are + past participle + by + subject: 'A letter is written by Ram.'",
         "సాధారణ వర్తమాన కర్మణి వాక్యం: కర్మ + is/am/are + past participle + by + కర్త: 'A letter is written by Ram.'"),
        ("'Generous' means giving freely; its opposite is 'stingy' (unwilling to give or spend).",
         "'Generous' అంటే ఉదారంగా ఇచ్చే; దాని వ్యతిరేకం 'Stingy' (పిసినారి)."),
        ("'Rapid' means fast or quick.",
         "'Rapid' అంటే వేగమైన (Quick)."),
        ("In imaginary 'if' sentences, 'were' is used for all subjects: 'If I were a bird…'.",
         "ఊహాజనిత 'if' వాక్యాలలో అన్ని కర్తలకు 'were' వాడతాం: 'If I were a bird…'."),
        ("An adjective describes a noun. 'Beautiful' describes (a beautiful flower); the others are not adjectives.",
         "విశేషణం నామవాచకాన్ని వర్ణిస్తుంది. 'Beautiful' వర్ణిస్తుంది (a beautiful flower); మిగతావి విశేషణాలు కావు."),
        ("'Police' is always plural, so it takes 'have'.",
         "'Police' ఎప్పుడూ బహువచనం, కాబట్టి 'have' వాడతాం."),
        ("'Expand' means to grow larger; its opposite is 'contract' (to become smaller).",
         "'Expand' అంటే విస్తరించు; దాని వ్యతిరేకం 'Contract' (కుంచించుకుపోవు)."),
        ("'Hydrophobia' = fear of water (Greek 'hydro' = water, 'phobia' = fear).",
         "'Hydrophobia' = నీటి భయం (గ్రీకు 'hydro' = నీరు, 'phobia' = భయం)."),
        ("We say 'good at' a subject or skill.",
         "ఒక సబ్జెక్టు లేదా నైపుణ్యంలో ప్రావీణ్యాన్ని 'good at' తో చెబుతాం."),
        ("In indirect speech after 'said', 'I am' becomes 'he was' (pronoun and tense change), joined with 'that'.",
         "'said' తర్వాత పరోక్ష కథనంలో 'I am' → 'he was' అవుతుంది (సర్వనామం, కాలం మారుతాయి); 'that' తో కలుపుతాం."),
        ("'Abundant' means more than enough; 'plentiful' means the same.",
         "'Abundant' అంటే సమృద్ధిగా ఉన్న; 'Plentiful' కూడా అదే అర్థం."),
        ("'Each of' takes a singular verb, so 'Each of the boys has a book' is correct.",
         "'Each of' తర్వాత ఏకవచన క్రియ వస్తుంది, కాబట్టి 'Each of the boys has a book' సరైనది."),
    ],
    "CE-MEN": [
        ("Rani's father's only son is Rani's brother. The man is her brother's son, so he is Rani's nephew.",
         "రాణి తండ్రి ఏకైక కొడుకు రాణి సోదరుడు. ఆ వ్యక్తి సోదరుని కొడుకు, కాబట్టి రాణికి మేనల్లుడు."),
        ("B is the daughter of C, and A is B's brother, so A is also C's child. A is male, so A is C's son.",
         "B, C కి కూతురు; A, B కి సోదరుడు, కాబట్టి A కూడా C సంతానమే. A పురుషుడు, కనుక C కి కొడుకు."),
        ("Your mother's father's only daughter is your mother herself.",
         "మీ తల్లి తండ్రికి ఏకైక కూతురు మీ తల్లే."),
        ("Y's son is X's father, so Y is X's father's father: X's grandfather.",
         "Y కొడుకు X తండ్రి, కాబట్టి Y అంటే X తండ్రికి తండ్రి: X తాత."),
        ("All dogs are inside 'animals', and all animals are inside 'living beings', so all dogs are living beings.",
         "కుక్కలన్నీ 'జంతువులు' లో ఉన్నాయి, జంతువులన్నీ 'జీవులు' లో ఉన్నాయి, కాబట్టి కుక్కలన్నీ జీవులే."),
        ("The pens that are books are also bags (all books are bags), so some pens are bags.",
         "పుస్తకాలైన కొన్ని పెన్నులు బ్యాగులు కూడా (అన్ని పుస్తకాలు బ్యాగులు), కాబట్టి కొన్ని పెన్నులు బ్యాగులు."),
        ("Rose, lotus and jasmine are flowers; mango is a fruit.",
         "గులాబీ, తామర, మల్లె పువ్వులు; మామిడి పండు."),
        ("Triangle, square and rectangle have straight sides and corners; a circle has none.",
         "త్రిభుజం, చతురస్రం, దీర్ఘచతురస్రాలకు సరళ భుజాలు, మూలలు ఉంటాయి; వృత్తానికి ఉండవు."),
        ("A doctor works in a hospital; a teacher works in a school.",
         "డాక్టర్ ఆసుపత్రిలో పనిచేస్తారు; ఉపాధ్యాయుడు పాఠశాలలో పనిచేస్తారు."),
        ("The eye is used to see; the ear is used to hear.",
         "కన్ను చూడటానికి; చెవి వినడానికి."),
        ("South-East moved to North: every direction turns 135° anticlockwise. West turned 135° anticlockwise becomes South-East.",
         "ఆగ్నేయం ఉత్తరం అయింది: ప్రతి దిశ 135° అపసవ్యంగా తిరిగింది. పడమరను 135° అపసవ్యంగా తిప్పితే ఆగ్నేయం."),
        ("North, turned 90° clockwise, is East. East turned 180° is West.",
         "ఉత్తరం నుండి 90° సవ్యదిశలో తిరిగితే తూర్పు. తూర్పు నుండి 180° తిరిగితే పడమర."),
        ("A non-leap year has 365 days = 52 weeks + 1 day. So 31 December falls on the same weekday as 1 January: Monday.",
         "లీపు కాని సంవత్సరంలో 365 రోజులు = 52 వారాలు + 1 రోజు. కాబట్టి డిసెంబర్ 31 కూడా జనవరి 1 వారమే: సోమవారం."),
        ("The hands coincide 11 times every 12 hours (once in each hour except between 11 and 1), so 22 times in a day.",
         "ప్రతి 12 గంటలలో ముల్లులు 11 సార్లు కలుస్తాయి (11 నుండి 1 మధ్య ఒక్కసారే), కాబట్టి రోజుకు 22 సార్లు."),
        ("21, 35 and 49 are multiples of 7 (7×3, 7×5, 7×7); 37 is not (it is a prime number).",
         "21, 35, 49 లు 7 గుణిజాలు (7×3, 7×5, 7×7); 37 కాదు (అది ప్రధాన సంఖ్య)."),
    ],
}


# ---------------- Worked solutions for the generated questions ----------------

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
TE_DAYS = ["సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం", "ఆదివారం"]
EN_DIRS = {"North": "ఉత్తరం", "South": "దక్షిణం", "East": "తూర్పు", "West": "పడమర"}


def num(x):
    x = round(x, 2)
    return str(int(x)) if x == int(x) else str(x)


def _ints(text):
    return [int(x) for x in re.findall(r"\d+", text)]


def _series(xs, ans):
    """Explains a number series from its terms and the answer."""
    d = [b - a for a, b in zip(xs, xs[1:])]
    if len(set(d)) == 1:
        return (f"Each term is {d[0]} more than the one before: {xs[-1]} + {d[0]} = {ans}.",
                f"ప్రతి పదం ముందు పదం కంటే {d[0]} ఎక్కువ: {xs[-1]} + {d[0]} = {ans}.")
    if all(a and b % a == 0 for a, b in zip(xs, xs[1:])) and len({b // a for a, b in zip(xs, xs[1:])}) == 1:
        r = xs[1] // xs[0]
        return (f"Each term is {r} times the one before: {xs[-1]} × {r} = {ans}.",
                f"ప్రతి పదం ముందు పదానికి {r} రెట్లు: {xs[-1]} × {r} = {ans}.")
    for p, name, te in ((2, "squares", "వర్గాలు"), (3, "cubes", "ఘనాలు")):
        roots = [round(x ** (1 / p)) for x in xs]
        if all(r ** p == x for r, x in zip(roots, xs)) and all(b - a == 1 for a, b in zip(roots, roots[1:])):
            n = roots[-1] + 1
            sup = "²" if p == 2 else "³"
            return (f"The terms are {name}: {', '.join(f'{r}{sup}' for r in roots)}. Next is {n}{sup} = {ans}.",
                    f"ఇవి వరుస సంఖ్యల {te}: {', '.join(f'{r}{sup}' for r in roots)}. తర్వాతిది {n}{sup} = {ans}.")
    dd = [b - a for a, b in zip(d, d[1:])]
    if len(set(dd)) == 1:
        nxt = d[-1] + dd[0]
        return (f"The differences are {', '.join(map(str, d))}, growing by {dd[0]} each time. Next difference is {nxt}: {xs[-1]} + {nxt} = {ans}.",
                f"భేదాలు {', '.join(map(str, d))}; ప్రతిసారి {dd[0]} పెరుగుతున్నాయి. తర్వాతి భేదం {nxt}: {xs[-1]} + {nxt} = {ans}.")
    return None


def explain_generated(en, correct):
    """(English, Telugu) worked solution for a template question, or None if the pattern isn't known."""
    m = re.fullmatch(r"What is (\d+)% of (\d+)\?", en)
    if m:
        p, n = map(int, m.groups())
        return (f"{p}% of {n} = {p}/100 × {n} = {num(p * n / 100)}.", f"{n} లో {p}% = {p}/100 × {n} = {num(p * n / 100)}.")
    m = re.fullmatch(r"The price of an item rises from ₹(\d+) to ₹(\d+)\. What is the percentage increase\?", en)
    if m:
        a, b = map(int, m.groups())
        v = num((b - a) / a * 100)
        # A few prices were rounded down to whole rupees (e.g. ₹550 → ₹687): the answer is the nearest option.
        near, near_te = ("", "") if f"{v}%" == correct else (f", which is about {correct} (the nearest option)", f", అంటే సుమారు {correct} (దగ్గరి ఆప్షన్)")
        return (f"Increase = ₹{b} − ₹{a} = ₹{b - a}. Percentage increase = {b - a}/{a} × 100 = {v}%{near}. Always divide by the original price.",
                f"పెరుగుదల = ₹{b} − ₹{a} = ₹{b - a}. పెరుగుదల శాతం = {b - a}/{a} × 100 = {v}%{near_te}. ఎప్పుడూ పాత ధరతో భాగించాలి.")
    m = re.search(r"buys an article for ₹(\d+) and sells it for ₹(\d+)\. What is the profit percentage", en)
    if m:
        cp, sp = map(int, m.groups())
        return (f"Profit = ₹{sp} − ₹{cp} = ₹{sp - cp}. Profit % = {sp - cp}/{cp} × 100 = {num((sp - cp) / cp * 100)}% (always on the cost price).",
                f"లాభం = ₹{sp} − ₹{cp} = ₹{sp - cp}. లాభ శాతం = {sp - cp}/{cp} × 100 = {num((sp - cp) / cp * 100)}% (ఎప్పుడూ కొన్న ధరపై).")
    m = re.fullmatch(r"An article bought for ₹(\d+) is sold for ₹(\d+)\. What is the loss percentage\?", en)
    if m:
        cp, sp = map(int, m.groups())
        return (f"Loss = ₹{cp} − ₹{sp} = ₹{cp - sp}. Loss % = {cp - sp}/{cp} × 100 = {num((cp - sp) / cp * 100)}% (always on the cost price).",
                f"నష్టం = ₹{cp} − ₹{sp} = ₹{cp - sp}. నష్ట శాతం = {cp - sp}/{cp} × 100 = {num((cp - sp) / cp * 100)}% (ఎప్పుడూ కొన్న ధరపై).")
    m = re.fullmatch(r"An article bought for ₹(\d+) is sold at a profit of (\d+)%\. What is the selling price\?", en)
    if m:
        cp, p = map(int, m.groups())
        sp = num(cp * (100 + p) / 100)
        return (f"Selling price = cost × (100 + profit%)/100 = {cp} × {100 + p}/100 = ₹{sp}.",
                f"అమ్మకపు ధర = కొన్న ధర × (100 + లాభ%)/100 = {cp} × {100 + p}/100 = ₹{sp}.")
    m = re.fullmatch(r"Find the simple interest on ₹(\d+) at (\d+)% per annum for (\d+) years\.", en)
    if m:
        p, r, t = map(int, m.groups())
        return (f"Simple interest = P × R × T / 100 = {p} × {r} × {t} / 100 = ₹{num(p * r * t / 100)}.",
                f"సాధారణ వడ్డీ = P × R × T / 100 = {p} × {r} × {t} / 100 = ₹{num(p * r * t / 100)}.")
    m = re.match(r"Find the compound interest on ₹(\d+) at (\d+)% per annum for 2 years", en)
    if m:
        p, r = map(int, m.groups())
        amt = p * (1 + r / 100) ** 2
        return (f"Amount = P(1 + R/100)² = {p} × ({num(1 + r / 100)})² = ₹{num(amt)}. Compound interest = amount − principal = {num(amt)} − {p} = ₹{num(amt - p)}.",
                f"మొత్తం = P(1 + R/100)² = {p} × ({num(1 + r / 100)})² = ₹{num(amt)}. చక్రవడ్డీ = మొత్తం − అసలు = {num(amt)} − {p} = ₹{num(amt - p)}.")
    m = re.fullmatch(r"₹(\d+) is divided between A and B in the ratio (\d+) : (\d+)\. What is A's share\?", en)
    if m:
        n, a, b = map(int, m.groups())
        return (f"Total parts = {a} + {b} = {a + b}. A's share = {a}/{a + b} × {n} = ₹{num(n * a / (a + b))}.",
                f"మొత్తం భాగాలు = {a} + {b} = {a + b}. A వాటా = {a}/{a + b} × {n} = ₹{num(n * a / (a + b))}.")
    m = re.fullmatch(r"Find the average of ([\d, ]+)\.", en)
    if m:
        xs = _ints(m.group(1))
        return (f"Sum = {' + '.join(map(str, xs))} = {sum(xs)}. Average = {sum(xs)} ÷ {len(xs)} = {num(sum(xs) / len(xs))}.",
                f"మొత్తం = {' + '.join(map(str, xs))} = {sum(xs)}. సగటు = {sum(xs)} ÷ {len(xs)} = {num(sum(xs) / len(xs))}.")
    m = re.match(r"A can complete a piece of work in (\d+) days and B in (\d+) days", en)
    if m:
        a, b = map(int, m.groups())
        return (f"In one day A does 1/{a} and B does 1/{b} of the work. Together: 1/{a} + 1/{b} = {a + b}/{a * b}. Days = {a * b}/{a + b} = {num(a * b / (a + b))} days.",
                f"ఒక రోజులో A 1/{a}, B 1/{b} భాగం పని చేస్తారు. కలిసి: 1/{a} + 1/{b} = {a + b}/{a * b}. రోజులు = {a * b}/{a + b} = {num(a * b / (a + b))} రోజులు.")
    m = re.fullmatch(r"Express a speed of (\d+) km/h in metres per second\.", en)
    if m:
        s = int(m.group(1))
        return (f"To change km/h to m/s, multiply by 5/18: {s} × 5/18 = {num(s * 5 / 18)} m/s.",
                f"కి.మీ./గం. ను మీ./సె. గా మార్చడానికి 5/18 తో గుణించాలి: {s} × 5/18 = {num(s * 5 / 18)} మీ./సె.")
    m = re.match(r"A train (\d+) m long is running at (\d+) km/h\. In how many seconds will it pass a pole\?", en)
    if m:
        length, s = map(int, m.groups())
        v = s * 5 / 18
        return (f"Speed = {s} × 5/18 = {num(v)} m/s. To pass a pole the train covers its own length: time = {length} ÷ {num(v)} = {num(length / v)} seconds.",
                f"వేగం = {s} × 5/18 = {num(v)} మీ./సె. స్తంభాన్ని దాటడానికి రైలు తన పొడవంత దూరం ప్రయాణించాలి: సమయం = {length} ÷ {num(v)} = {num(length / v)} సెకన్లు.")

    m = re.fullmatch(r"Find the area of a rectangle of length (\d+) m and breadth (\d+) m\.", en)
    if m:
        l, b = map(int, m.groups())
        return (f"Area of a rectangle = length × breadth = {l} × {b} = {l * b} sq m.", f"దీర్ఘచతురస్ర వైశాల్యం = పొడవు × వెడల్పు = {l} × {b} = {l * b} చ.మీ.")
    m = re.fullmatch(r"Find the perimeter of a rectangle of length (\d+) cm and breadth (\d+) cm\.", en)
    if m:
        l, b = map(int, m.groups())
        return (f"Perimeter = 2 × (length + breadth) = 2 × ({l} + {b}) = {2 * (l + b)} cm.", f"చుట్టుకొలత = 2 × (పొడవు + వెడల్పు) = 2 × ({l} + {b}) = {2 * (l + b)} సెం.మీ.")
    m = re.match(r"Find the area of a circle of radius (\d+) cm\.", en)
    if m:
        r = int(m.group(1))
        return (f"Area = πr² = 22/7 × {r} × {r} = {num(22 * r * r / 7)} sq cm.", f"వైశాల్యం = πr² = 22/7 × {r} × {r} = {num(22 * r * r / 7)} చ.సెం.మీ.")
    m = re.match(r"Find the circumference of a circle of radius (\d+) cm\.", en)
    if m:
        r = int(m.group(1))
        return (f"Circumference = 2πr = 2 × 22/7 × {r} = {num(44 * r / 7)} cm.", f"పరిధి = 2πr = 2 × 22/7 × {r} = {num(44 * r / 7)} సెం.మీ.")
    m = re.fullmatch(r"Find the area of a triangle with base (\d+) cm and height (\d+) cm\.", en)
    if m:
        b, h = map(int, m.groups())
        return (f"Area of a triangle = ½ × base × height = ½ × {b} × {h} = {num(b * h / 2)} sq cm.", f"త్రిభుజ వైశాల్యం = ½ × భూమి × ఎత్తు = ½ × {b} × {h} = {num(b * h / 2)} చ.సెం.మీ.")
    m = re.fullmatch(r"Find the volume of a cube of side (\d+) cm\.", en)
    if m:
        a = int(m.group(1))
        return (f"Volume of a cube = side³ = {a} × {a} × {a} = {a ** 3} cu cm.", f"ఘనం ఘనపరిమాణం = భుజం³ = {a} × {a} × {a} = {a ** 3} ఘ.సెం.మీ.")
    m = re.fullmatch(r"Find the square root of (\d+)\.", en)
    if m:
        n = math.isqrt(int(m.group(1)))
        return (f"{n} × {n} = {n * n}, so √{n * n} = {n}.", f"{n} × {n} = {n * n}, కాబట్టి √{n * n} = {n}.")
    m = re.fullmatch(r"Find the LCM of (\d+) and (\d+)\.", en)
    if m:
        a, b = map(int, m.groups())
        g = math.gcd(a, b)
        return (f"HCF of {a} and {b} is {g}. LCM = ({a} × {b}) ÷ HCF = {a * b} ÷ {g} = {a * b // g}.",
                f"{a}, {b} ల గ.సా.భా. {g}. క.సా.గు. = ({a} × {b}) ÷ గ.సా.భా. = {a * b} ÷ {g} = {a * b // g}.")
    m = re.fullmatch(r"Find the HCF of (\d+) and (\d+)\.", en)
    if m:
        a, b = map(int, m.groups())
        g = math.gcd(a, b)
        return (f"{a} = {g} × {a // g} and {b} = {g} × {b // g}. {a // g} and {b // g} have no common factor, so the HCF is {g}.",
                f"{a} = {g} × {a // g}, {b} = {g} × {b // g}. {a // g}, {b // g} లకు ఉమ్మడి కారణాంకం లేదు, కాబట్టి గ.సా.భా. {g}.")
    m = re.fullmatch(r"Simplify: (\d+) \+ (\d+) × (\d+) − (\d+)", en)
    if m:
        a, b, c, d = map(int, m.groups())
        return (f"BODMAS: multiply first. {b} × {c} = {b * c}; then {a} + {b * c} − {d} = {a + b * c - d}.",
                f"BODMAS: ముందు గుణకారం. {b} × {c} = {b * c}; తర్వాత {a} + {b * c} − {d} = {a + b * c - d}.")
    m = re.match(r"If x \+ y = (\d+) and xy = (\d+), find the value of x² \+ y²\.", en)
    if m:
        s, p = map(int, m.groups())
        return (f"x² + y² = (x + y)² − 2xy = {s}² − 2 × {p} = {s * s} − {2 * p} = {s * s - 2 * p}.",
                f"x² + y² = (x + y)² − 2xy = {s}² − 2 × {p} = {s * s} − {2 * p} = {s * s - 2 * p}.")
    m = re.match(r"The two shorter sides of a right-angled triangle are (\d+) cm and (\d+) cm\.", en)
    if m:
        a, b = map(int, m.groups())
        c = math.isqrt(a * a + b * b)
        return (f"Pythagoras: hypotenuse² = {a}² + {b}² = {a * a} + {b * b} = {a * a + b * b}, so hypotenuse = √{a * a + b * b} = {c} cm.",
                f"పైథాగరస్ సిద్ధాంతం: కర్ణం² = {a}² + {b}² = {a * a} + {b * b} = {a * a + b * b}, కాబట్టి కర్ణం = √{a * a + b * b} = {c} సెం.మీ.")

    m = re.fullmatch(r"Find the next number in the series: ([\d, ]+), \?", en)
    if m:
        return _series(_ints(m.group(1)), int(correct))
    m = re.fullmatch(r"Find the next letter in the series: ([A-Z, ]+), \?", en)
    if m:
        xs = re.findall(r"[A-Z]", m.group(1))
        k = LETTERS.index(xs[1]) - LETTERS.index(xs[0])
        return (f"Each letter is {k} places after the previous one: {xs[-1]} + {k} = {correct}.",
                f"ప్రతి అక్షరం ముందు అక్షరం కంటే {k} స్థానాలు ముందుకు: {xs[-1]} + {k} = {correct}.")
    m = re.fullmatch(r"In a certain code, ([A-Z]+) is written as ([A-Z]+)\. How is ([A-Z]+) written in that code\?", en)
    if m:
        w1, c1, w2 = m.groups()
        k = (LETTERS.index(c1[0]) - LETTERS.index(w1[0])) % 26
        k = k - 26 if k > 13 else k
        how = f"{k} place{'s' if abs(k) != 1 else ''} {'forward' if k > 0 else 'back'}"
        how_te = f"{abs(k)} స్థానం{'లు' if abs(k) != 1 else ''} {'ముందుకు' if k > 0 else 'వెనక్కి'}"
        return (f"Each letter moves {how} ({w1[0]} → {c1[0]}). Doing the same to {w2} gives {correct}.",
                f"ప్రతి అక్షరం {how_te} జరుగుతుంది ({w1[0]} → {c1[0]}). {w2} కు అలాగే చేస్తే {correct}.")
    m = re.fullmatch(r"Find the missing term: (\d+) : (\d+) :: (\d+) : \?", en)
    if m:
        a, a2, b = map(int, m.groups())
        p, word, te = (2, "square", "వర్గం") if a * a == a2 else (3, "cube", "ఘనం")
        sup = "²" if p == 2 else "³"
        return (f"{a2} is the {word} of {a} ({a}{sup}). So the answer is {b}{sup} = {b ** p}.",
                f"{a2} అనేది {a} యొక్క {te} ({a}{sup}). కాబట్టి సమాధానం {b}{sup} = {b ** p}.")
    m = re.fullmatch(r"(\w+) walks (\d+) km towards (\w+) and then (\d+) km towards (\w+)\. How far is \w+ from the starting point\?", en)
    if m:
        _, a, d1, b, d2 = m.groups()
        a, b = int(a), int(b)
        c = math.isqrt(a * a + b * b)
        return (f"{d1} and {d2} are at right angles, so the distance is the hypotenuse: √({a}² + {b}²) = √{a * a + b * b} = {c} km.",
                f"{EN_DIRS[d1]}, {EN_DIRS[d2]} లంబంగా ఉంటాయి, కాబట్టి దూరం కర్ణమే: √({a}² + {b}²) = √{a * a + b * b} = {c} కి.మీ.")
    m = re.fullmatch(r"Which is the (\d+)th letter from the right end of the English alphabet\?", en)
    if m:
        k = int(m.group(1))
        return (f"kth from the right = (27 − k)th from the left: 27 − {k} = {27 - k}, and the {27 - k}th letter is {correct}.",
                f"కుడి నుండి k వ అక్షరం = ఎడమ నుండి (27 − k) వ అక్షరం: 27 − {k} = {27 - k}; {27 - k} వ అక్షరం {correct}.")
    m = re.fullmatch(r"Which is the (\d+)th letter of the English alphabet \(from the left\)\?", en)
    if m:
        k = int(m.group(1))
        anchors = [(5, "E"), (10, "J"), (15, "O"), (20, "T"), (25, "Y")]
        near = max([x for x in anchors if x[0] <= k], default=(1, "A"))
        return (f"Use EJOTY: E=5, J=10, O=15, T=20, Y=25. {near[1]} is {near[0]}, so the {k}th letter is {correct}.",
                f"EJOTY గుర్తుంచుకోండి: E=5, J=10, O=15, T=20, Y=25. {near[1]} = {near[0]}, కాబట్టి {k} వ అక్షరం {correct}.")

    m = re.fullmatch(r"What day of the week is (\d+) (\w+) (\d+)\?", en)
    if m:
        d = datetime.datetime.strptime(" ".join(m.groups()), "%d %B %Y").date()
        n = (d - datetime.date(2024, 1, 1)).days
        en_days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        return (f"1 January 2024 was a Monday. {m.group(1)} {m.group(2)} {m.group(3)} is {n} days later; {n} = 7 × {n // 7} + {n % 7}, so move {n % 7} day(s) on from Monday: {en_days[d.weekday()]}.",
                f"1 జనవరి 2024 సోమవారం. ఇచ్చిన తేదీ {n} రోజుల తర్వాత; {n} = 7 × {n // 7} + {n % 7}, కాబట్టి సోమవారం నుండి {n % 7} రోజులు ముందుకు: {TE_DAYS[d.weekday()]}.")
    m = re.search(r"of a clock at (\d+):(\d+)\?", en)
    if m:
        h, mi = map(int, m.groups())
        raw = abs(30 * (h % 12) - 5.5 * mi)
        tail = f"; the smaller angle is 360 − {num(raw)} = {num(360 - raw)}°" if raw > 180 else ""
        tail_te = f"; చిన్న కోణం 360 − {num(raw)} = {num(360 - raw)}°" if raw > 180 else ""
        return (f"Angle = |30 × H − 5.5 × M| = |30 × {h % 12} − 5.5 × {mi}| = {num(raw)}°{tail}.",
                f"కోణం = |30 × H − 5.5 × M| = |30 × {h % 12} − 5.5 × {mi}| = {num(raw)}°{tail_te}.")
    m = re.match(r"In a row of (\d+) students, Kiran is (\d+)th from the left\.", en)
    if m:
        n, k = map(int, m.groups())
        return (f"Position from the right = total − position from the left + 1 = {n} − {k} + 1 = {n - k + 1}.",
                f"కుడి నుండి స్థానం = మొత్తం − ఎడమ నుండి స్థానం + 1 = {n} − {k} + 1 = {n - k + 1}.")
    m = re.match(r"In a row, Asha is (\d+)th from the left and (\d+)th from the right\.", en)
    if m:
        a, b = map(int, m.groups())
        return (f"Total = left position + right position − 1 (Asha is counted twice) = {a} + {b} − 1 = {a + b - 1}.",
                f"మొత్తం = ఎడమ స్థానం + కుడి స్థానం − 1 (ఆశాను రెండుసార్లు లెక్కించాం) = {a} + {b} − 1 = {a + b - 1}.")
    m = re.match(r"The sum of the ages of a father and his son is (\d+) years\. The father is (\d+) times as old as the son\.", en)
    if m:
        s, k = map(int, m.groups())
        return (f"Let the son be x; the father is {k}x. x + {k}x = {k + 1}x = {s}, so x = {s} ÷ {k + 1} = {s // (k + 1)} years.",
                f"కొడుకు వయస్సు x అనుకోండి; తండ్రి {k}x. x + {k}x = {k + 1}x = {s}, కాబట్టి x = {s} ÷ {k + 1} = {s // (k + 1)} సంవత్సరాలు.")
    return None
