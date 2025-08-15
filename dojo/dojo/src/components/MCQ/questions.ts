export interface Question {
    id: number;
    question: string;
    choices: string[];
    answer: string;
}

export const questions: Question[] = [
    {
        id: 1,
        question: "Our core values? (hmaarI maula isawat ilaKo?)",
        choices: [
            "Customer Delight / Quality",
            "Innovation & Creativity",
            "Respect for Individual / Ownership",
            "]prao@t saBaI"
        ],
        answer: ""
    },
    {
        id: 2,
        question: "सुरक्षा का मुख्य उद्देश्य क्या है?",
        choices: [
            "लाभ कमाना",
            "दुर्घटनाओं को रोकना",
            "उत्पाद बेचना",
            "मनोरंजन"
        ],
        answer: "दुर्घटनाओं को रोकना"
    },
    {
        id: 3,
        question: "कार्यस्थल पर स्लिप और फॉल की मुख्य वजह क्या होती है?",
        choices: [
            "तेज़ हवा",
            "गीला फर्श",
            "ऊँचे तापमान",
            "ज़्यादा रोशनी"
        ],
        answer: "गीला फर्श"
    },
    {
        id: 4,
        question: "Why should we follow the safety rules? (Agar hma saurxaa ko inayamaaoM ka palana kroMgaoM tao?)",
        choices: [
            "To maintain 5S (5S बनाए रखने के लिए)",
            "To avoid accident (दुर्घटना से बचने के लिए)",
            "To maintain discipline (अनुशासन बनाए रखना)",
            "]prao@t saBaI"
        ],
        answer: "To avoid accident (दुर्घटना से बचने के लिए)"
    },
    {
        id: 5,
        question: "What is the meaning of SEIRI? (SEIRI ka matlaba @yaa hO?)",
        choices: [
            "Sorting Out – CaTnaa",
            "Set in Order – sauvyaisqat",
            "Discipline – AnauSaasana",
            "]prao@t saBaI"
        ],
        answer: "Sorting Out – CaTnaa"
    },
    {
        id: 6,
        question: "What is the 1st S of 5S? (5s maoM sao pihlaa S @yaa hO?)",
        choices: [
            "safa[-",
            "CaTnaa",
            "maanakIkrNa",
            "]prao@t saBaI"
        ],
        answer: "safa[-"
    },
    {
        id: 7,
        question: "What is the 3rd S of 5S? (5s maoM sao tIsara S @yaa hO?)",
        choices: [
            "safa[-",
            "CaTnaa",
            "maanakIkrNa",
            "]prao@t saBaI"
        ],
        answer: "maanakIkrNa"
    },
    {
        id: 8,
        question: "What is the 4th S of 5-S? (5s maoM sao 4th s kaona saa hO?)",
        choices: [
            "maanakIkrNa",
            "CaTnaa",
            "safa[-",
            "]prao@t saBaI"
        ],
        answer: "maanakIkrNa"
    },
    {
        id: 9,
        question: "PPE का पूरा नाम क्या है?",
        choices: [
            "Personal Privacy Equipment",
            "Public Protection Essentials",
            "Personal Protective Equipment",
            "Physical Protection Entry"
        ],
        answer: "Personal Protective Equipment"
    },
    {
        id: 10,
        question: "Who should do 5's?(5s iksanao krnaa hO?)",
        choices: [
            "Housekeeping Person (हाउसकीपिंग व्यक्ति)",
            "Production Person (p`aoD@Sana vyai@t)",
            "Everybody(saBaI)"
        ],
        answer: "Everybody(saBaI)"
    },
    {
        id: 11,
        question: "सुरक्षा हेलमेट का मुख्य उद्देश्य क्या है?",
        choices: [
            "फैशन दिखाना",
            "सिर को धूप से बचाना",
            "सिर को चोट से बचाना",
            "कानों की रक्षा करना"
        ],
        answer: "सिर को चोट से बचाना"
    },
    {
        id: 12,
        question: "How to operate fire extinguisher? (fire extinguisher kao kOsao [stomaala krgaoM?)",
        choices: [
            "Pull, Aim, Squeeze, Sweep",
            "Point, Alert, Spray, Stop",
            "Push, Aim, Slide, Spray",
            "Pull, Alert, Squeeze, Stop"
        ],
        answer: "Pull, Aim, Squeeze, Sweep"
    },
    {
        id: 13,
        question: "What is a Class A fire? (Class – A ik Aaga @yaa haotI hO?)",
        choices: [
            "ज्वलनशील गैसों से संबंधित आग",
            "खाना पकाने के तेलों से संबंधित आग",
            "सामान्य दहनशील पदार्थों (लकड़ी, कागज) से संबंधित आग",
            "विद्युत उपकरणों से संबंधित आग"
        ],
        answer: "सामान्य दहनशील पदार्थों (लकड़ी, कागज) से संबंधित आग"
    },
    {
        id: 14,
        question: "आपातकालीन निकासी मार्ग (Emergency Exit) हमेशा होना चाहिए?",
        choices: [
            "बंद",
            "साफ और अवरुद्ध रहित",
            "सजावटी सामान से भरा",
            "लॉक किया हुआ"
        ],
        answer: "साफ और अवरुद्ध रहित"
    },
    {
        id: 15,
        question: "किस श्रेणी की आग में ज्वलनशील तरल जैसे पेट्रोल या डीज़ल शामिल होते हैं?",
        choices: [
            "Class - A",
            "Class - B",
            "Class - C",
            "Class - D"
        ],
        answer: "Class - B"
    },
    {
        id: 16,
        question: "आपातकालीन तैयारी योजना (Emergency Preparedness Plan) का मुख्य उद्देश्य क्या है?",
        choices: [
            "आपदा के बाद पुनर्निर्माण कार्य",
            "आपात स्थिति के दौरान भ्रम फैलाना",
            "आपात स्थिति में जान-माल की सुरक्षा और प्रभाव को कम करना",
            "नियमित दिनचर्या को बाधित करना"
        ],
        answer: "आपात स्थिति में जान-माल की सुरक्षा और प्रभाव को कम करना"
    },
    {
        id: 17,
        question: "सुरक्षा उपकरणों का नियमित निरीक्षण क्यों आवश्यक है?",
        choices: [
            "उन्हें चमकाने के लिए",
            "फैशन के लिए",
            "यह सुनिश्चित करने के लिए कि वे कार्य कर रहे हैं",
            "उन्हें हटाने के लिए"
        ],
        answer: "यह सुनिश्चित करने के लिए कि वे कार्य कर रहे हैं"
    },
    {
        id: 18,
        question: "ऊंचाई पर काम करते समय किस सुरक्षा उपकरण की आवश्यकता होती है?",
        choices: [
            "फेस मास्क",
            "हार्नेस बेल्ट",
            "दस्ताने",
            "जूते"
        ],
        answer: "हार्नेस बेल्ट"
    },
    {
        id: 19,
        question: "आपात स्थिति में सबसे उपयुक्त प्रतिक्रिया क्या होती है?",
        choices: [
            "घबराना",
            "चिल्लाना",
            "योजना का पालन करना",
            "वीडियो बनाना"
        ],
        answer: "योजना का पालन करना"
    },
    {
        id: 20,
        question: "आग लगने की स्थिति में सबसे पहला कदम क्या होना चाहिए?",
        choices: [
            "भागना",
            "पानी फेंकना",
            "अग्निशामक यंत्र का उपयोग करना",
            "अलार्म बजाना और स्थान खाली करना"
        ],
        answer: "अलार्म बजाना और स्थान खाली करना"
    }
];