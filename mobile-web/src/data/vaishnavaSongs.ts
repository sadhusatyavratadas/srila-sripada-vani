export interface VaishnavaSong {
  id: string;
  title: string;
  author: string;
  category: 'Morning' | 'Arati' | 'Pranama' | 'Bhajana' | 'Siksastakam';
  verses: Array<{
    sanskrit: string;
    translation: string;
  }>;
}

export const VAISHNAVA_SONGS: VaishnavaSong[] = [
  {
    id: 'sripada-maharaja-pranama',
    title: 'Bhaktisvarupa Damodara Swami-pranati',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'nama oṁ viṣṇu-pādāya kṛṣṇa-preṣṭhāya bhū-tale\nśrīmate bhaktisvarūpa-dāmodara-svāmin iti nāmine',
        translation: 'I offer my respectful obeisances unto His Divine Grace Bhaktisvarūpa Dāmodara Swami Śrīla Śrīpāda, who is situated at the lotus feet of Lord Viṣṇu and is very dear to Lord Kṛṣṇa on this earth.',
      },
      {
        sanskrit: 'namaḥ sad-bhakta-maṇaye maṇipura-udbhavāya ca\nprabhupāda-lasad-vāṇī-pracāra-niratāya te',
        translation: 'I offer my respectful obeisances unto you, the jewel among pure devotees, who appeared in the sacred land of Manipur and are eagerly engaged in preaching the radiant message of Śrīla Prabhupāda.',
      },
      {
        sanskrit: 'babhruvāhana-vaṁśābdhi-somāya śubha-dṛṣṭaye\nśūnyavādī-madebhendra-siṁhāya bhagavate namaḥ',
        translation: 'I offer my respectful obeisances unto you, who appeared like the moon in the ocean of the dynasty of Babhruvāhana and whose very glance is auspicious. You are like a lion that overpowers the atheistic voidism of the śūnyavādīs, which is compared to a maddened elephant.',
      },
      {
        sanskrit: 'abhayādi-guṇāḍhyāya sad-vijñāna-ghanāya ca\nnavya-vijñāna-tamas-sūryāya te namaḥ',
        translation: 'I offer my respectful obeisances unto you, who are foremost in possessing saintly qualities beginning with fearlessness (abhaya), who are like a dense cloud of transcendental knowledge (sad-vijñāna), and who are like the sun dispelling the darkness of modern materialistic science.',
      },
    ],
  },
  {
    id: 'prabhupada-pranati',
    title: 'Bhaktivedanta Swami-pranati (Srila Prabhupada)',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'nama oṁ viṣṇu-pādāya kṛṣṇa-preṣṭhāya bhū-tale\nśrīmate bhaktivedānta-svāmin iti nāmine\nnamas te sārasvate deve gaura-vāṇī-pracāriṇe\nnirviśeṣa-śūnyavādi-pāścātya-deśa-tāriṇe',
        translation: 'I offer my respectful obeisances unto His Divine Grace A. C. Bhaktivedanta Swami Prabhupāda, who is very dear to Lord Kṛṣṇa, having taken shelter at His lotus feet. Our respectful obeisances are unto you, O spiritual master, servant of Sarasvatī Gosvāmī. You are kindly preaching the message of Lord Caitanyadeva and delivering the Western countries, which are filled with impersonalism and voidism.',
      },
    ],
  },
  {
    id: 'bhaktisiddhanta-pranati',
    title: 'Srila Bhaktisiddhanta Sarasvati-pranati',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'nama oṁ viṣṇu-pādāya kṛṣṇa-preṣṭhāya bhū-tale\nśrīmate bhaktisiddhānta-sarasvatīti nāmine\nśrī-vārṣabhānavī-devī-dayitāya kṛpābdhaye\nkṛṣṇa-sambandha-vijñāna-dāyine prabhave namaḥ',
        translation: 'I offer my respectful obeisances unto His Divine Grace Bhaktisiddhānta Sarasvatī, who is very dear to Lord Kṛṣṇa, having taken shelter at His lotus feet. I offer my respectful obeisances to Śrī Vārṣabhānavī-devī-dayita dāsa, who is favored by Śrīmatī Rādhārāṇī and who is the ocean of transcendental mercy and the deliverer of the science of Kṛṣṇa.',
      },
    ],
  },
  {
    id: 'gaurakisora-pranati',
    title: 'Srila Gaurakisora-pranati',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'namo gaurakiśorāya sākṣād-vairāgya-mūrtaye\nvipralambha-rasāmbhodhe pādāmbujāya te namaḥ',
        translation: 'I offer my respectful obeisances unto Gaurakiśora dāsa Bābājī Mahārāja, who is renunciation personified. He is always merged in a feeling of separation and intense love of Kṛṣṇa.',
      },
    ],
  },
  {
    id: 'bhaktivinoda-pranati',
    title: 'Srila Bhaktivinoda-pranati',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'namo bhaktivinodāya sac-cid-ānanda-nāmine\ngaura-śakti-svarūpāya rūpānuga-varāya te',
        translation: 'I offer my respectful obeisances unto Saccidānanda Bhaktivinoda, who is transcendental energy of Caitanya Mahāprabhu. He is a strict follower of the Gosvāmīs, headed by Śrīla Rūpa.',
      },
    ],
  },
  {
    id: 'jagannatha-pranati',
    title: 'Srila Jagannatha-pranati',
    author: 'Traditional',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'gaurāvirbhāva-bhūmes tvaṁ nirdeṣṭā saj-jana-priyaḥ\nvaiṣṇava-sārvabhaumaḥ śrī-jagannāthāya te namaḥ',
        translation: 'I offer my respectful obeisances unto Jagannātha dāsa Bābājī, who is respected by the entire Vaiṣṇava community and who discovered the place where Lord Caitanya appeared.',
      },
    ],
  },
  {
    id: 'sad-gosvamy-astakam',
    title: 'Sri Sad-gosvamy-astakam',
    author: 'Srila Srinivasa Acarya',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'kṛṣṇotkīrtana-gāna-nartana-parau premāmṛtāmbho-nidhī\ndhīrādhīra-jana-priyau priya-karau nirmatsarau pūjitau\nśrī-caitanya-kṛpā-bharau bhuvi bhuvo bhārāvahantārakau\nvande rūpa-sanātanau raghu-yugau śrī-jīva-gopālakau',
        translation: 'I offer my respectful obeisances unto the six Gosvāmīs, namely Śrī Rūpa Gosvāmī, Śrī Sanātana Gosvāmī, Śrī Raghunātha Bhaṭṭa Gosvāmī, Śrī Raghunātha dāsa Gosvāmī, Śrī Jīva Gosvāmī, and Śrī Gopāla Bhaṭṭa Gosvāmī, who are always engaged in chanting the holy name of Kṛṣṇa and dancing. They are just like the ocean of love of God, and they are popular both with the gentle and with the ruffians, because they are not envious of anyone.',
      },
    ],
  },
  {
    id: 'guru-vandana',
    title: 'Sri Guru-vandana',
    author: 'Srila Narottama dasa Thakura',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'śrī-guru-caraṇa-padma, kevala-bhakati-sadma,\nvando mui sāvadhyāna mate\njāhāra prasāde bhāi, e bhava toriyā yāi,\nkṛṣṇa-prāpti hoy jāhā haite',
        translation: 'The lotus feet of the spiritual master are the abode of pure devotional service. I bow down to those lotus feet with great care and attention. By his mercy, my dear brother, one crosses over this ocean of material existence and attains Kṛṣṇa.',
      },
      {
        sanskrit: 'guru-mukha-padma-vākya, cittete koriyā aikya,\nār nā koriho mane āśā\nśrī-guru-caraṇe rati, ei se uttama-gati,\nje prasāde pūre sarva āśā',
        translation: 'Make the teachings from the lotus mouth of the spiritual master one with your heart, and do not desire anything else. Attachment to the lotus feet of Śrī Guru is the highest perfection, by whose mercy all spiritual desires are fulfilled.',
      },
    ],
  },
  {
    id: 'mangala-arati',
    title: 'Sri Gurvastakam',
    author: 'Srila Visvanatha Cakravarti Thakura',
    category: 'Arati',
    verses: [
      {
        sanskrit: 'saṁsāra-dāvānala-līḍha-loka-\ntrāṇāya kāruṇya-ghanāghanatvam\nprāptasya kalyāṇa-guṇārṇavasya\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is receiving benediction from the ocean of mercy. Just as a cloud pours water on a forest fire to extinguish it, so the spiritual master delivers the materially afflicted world by extinguishing the blazing fire of material existence.',
      },
      {
        sanskrit: 'mahāprabhoḥ kīrtana-nṛtya-gīta-\nvāditra-mādyan-manaso rasena\nromāñca-kampāśru-taraṅga-bhājo\nvande guroḥ śrī-caraṇāravindam',
        translation: 'Chanting the holy name, dancing in ecstasy, singing, and playing musical instruments, the spiritual master is always gladdened by the saṅkīrtana movement of Lord Caitanya Mahāprabhu.',
      },
      {
        sanskrit: 'śrī-vigrahārādhana-nitya-nānā-\nśṛṅgāra-tan-mandira-mārjanādau\nyuktasya bhaktāṁś ca niyuñjato ’pi\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is always engaged in the temple worship of Śrī Śrī Rādhā and Kṛṣṇa, and also engages his disciples in such worship.',
      },
      {
        sanskrit: 'catur-vidha-śrī-bhagavat-prasāda-\nsvādvanna-tṛptān hari-bhakta-saṅghān\nkṛtvaiva tṛptiṁ bhajataḥ sadaiva\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is always offering Kṛṣṇa four kinds of delicious food, and when he sees that the devotees are satisfied by eating bhagavat-prasāda, he is satisfied.',
      },
      {
        sanskrit: 'śrī-rādhikā-mādhavayor apāra-\nmādhurya-līlā guṇa-rūpa-nāmnām\nprati-kṣaṇāsvādana-lolupasya\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is always eager to hear and chant about the unlimited conjugal pastimes of Rādhikā and Mādhava, and Their qualities, names, and forms.',
      },
      {
        sanskrit: 'nikuñja-yūno rati-keli-siddhyai\nyā yālibhir yuktir apekṣaṇīyā\ntatrāti-dākṣyād ati-vallabhasya\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is very dear, because he is expert in assisting the gopīs in their arrangements for the perfection of Rādhā and Kṛṣṇa’s conjugal loving affairs.',
      },
      {
        sanskrit: 'sākṣād-dharitvena samasta-śāstrair\nuktas tathā bhāvyata eva sadbhiḥ\nkintu prabhor yaḥ priya eva tasya\nvande guroḥ śrī-caraṇāravindam',
        translation: 'The spiritual master is to be honored as much as the Supreme Lord, because he is the most confidential servitor of the Lord.',
      },
      {
        sanskrit: 'yasya prasādād bhagavat-prasādo\nyasyāprasādān na gatiḥ kuto ’pi\ndhyāyan stuvaṁs tasya yaśas tri-sandhyaṁ\nvande guroḥ śrī-caraṇāravindam',
        translation: 'By the mercy of the spiritual master one receives the benediction of Kṛṣṇa. Without the grace of the spiritual master, one cannot make any advancement.',
      },
    ],
  },
  {
    id: 'jaya-radha-madhava',
    title: 'Jaya Radha-Madhava',
    author: 'Srila Bhaktivinoda Thakura',
    category: 'Bhajana',
    verses: [
      {
        sanskrit: 'jaya rādhā-mādhava kuñja-bihārī\ngopī-jana-vallabha giri-vara-dhārī\nyaśodā-nandana braja-jana-rañjana\nyāmuna-tīra-vana-cārī',
        translation: 'All glories to Rādhā and Mādhava, who sport in the groves of Vṛndāvana! Kṛṣṇa is the lover of the gopīs and the lifter of Govardhana Hill. He is the beloved son of Yaśodā, the delighter of the residents of Vraja, and He wanders in the forests along the banks of the Yamunā.',
      },
    ],
  },
  {
    id: 'nrsimha-pranama',
    title: 'Sri Nrsimha-pranama',
    author: 'Traditional Vaisnava Prayer',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'namas te narasiṁhāya prahlādāhlāda-dāyine\nhiraṇyakaśipor vakṣaḥ-śilā-ṭaṅka-nakhālaye',
        translation: 'I offer my obeisances to Lord Narasiṁha, who gives joy to Prahlāda Mahārāja and whose nails are like chisels on the stonelike chest of the demon Hiraṇyakaśipu.',
      },
      {
        sanskrit: 'ito nṛsiṁhaḥ parato nṛsiṁho\nyato yato yāmi tato nṛsiṁhaḥ\nbahir nṛsiṁho hṛdaye nṛsiṁho\nnṛsiṁham ādiṁ śaraṇaṁ prapadye',
        translation: 'Lord Nṛsiṁha is here and also there. Wherever I go Lord Nṛsiṁha is there. He is in the heart and is outside as well. I surrender to Lord Nṛsiṁha, the origin of all things and the supreme refuge.',
      },
      {
        sanskrit: 'tava kara-kamala-vare nakham adbhuta-śṛṅgaṁ\ndalita-hiraṇyakaśipu-tanu-bhṛṅgam\nkeśava dhṛta-narahari-rūpa jaya jagadīśa hare',
        translation: 'O Keśava! O Lord of the universe! O Lord Hari, who have assumed the form of half-man, half-lion! All glories to You! Just as one can easily crush a wasp between one’s fingernails, so in the same way the body of the wasplike demon Hiraṇyakaśipu has been ripped apart by the wonderful pointed nails on Your beautiful lotus hands.',
      },
    ],
  },
  {
    id: 'sikshashtakam-1',
    title: 'Sri Siksastakam',
    author: 'Sri Caitanya Mahaprabhu',
    category: 'Siksastakam',
    verses: [
      {
        sanskrit: 'ceto-darpaṇa-mārjanaṁ bhava-mahā-dāvāgni-nirvāpaṇaṁ\nśreyaḥ-kairava-candrikā-vitaraṇaṁ vidyā-vadhū-jīvanam\nānandāmbudhi-vardhanaṁ prati-padaṁ pūrṇāmṛtāsvādanaṁ\nsarvātma-snapanaṁ paraṁ vijayate śrī-kṛṣṇa-saṅkīrtanam',
        translation: 'Glory to the śrī-kṛṣṇa-saṅkīrtana, which cleanses the heart of all the dust accumulated for years and extinguishes the fire of conditional life, of repeated birth and death.',
      },
      {
        sanskrit: 'nāmnām akāri bahudhā nija-sarva-śaktis\ntatrārpitā niyamitaḥ smaraṇe na kālaḥ\netādṛśī tava kṛpā bhagavan mamāpi\ndurdaivam īdṛśam ihājani nānurāgaḥ',
        translation: 'O my Lord, Your holy name alone can render all benediction to living beings, and thus You have hundreds and millions of names, like Kṛṣṇa and Govinda.',
      },
      {
        sanskrit: 'tṛṇād api sunīcena taror api sahiṣṇunā\namāninā mānadena kīrtanīyaḥ sadā hariḥ',
        translation: 'One should chant the holy name of the Lord in a humble state of mind, thinking oneself lower than the straw in the street; one should be more tolerant than a tree, devoid of all sense of false prestige, and should be ready to offer all respect to others.',
      },
      {
        sanskrit: 'na dhanaṁ na janaṁ na sundarīṁ\nkavitāṁ vā jagad-īśa kāmaye\nmama janmani janmanīśvare\nbhavatād bhaktir ahaitukī tvayi',
        translation: 'O almighty Lord, I have no desire to accumulate wealth, nor do I desire beautiful women, nor do I want any number of followers. I only want Your causeless devotional service, birth after birth.',
      },
      {
        sanskrit: 'ayi nanda-tanuja kiṅkaraṁ\npatitaṁ māṁ viṣame bhavāmbudhau\nkṛpayā tava pāda-paṅkaja-\nsthita-dhūlī-sadṛśaṁ vicintaya',
        translation: 'O son of Mahārāja Nanda (Kṛṣṇa), I am Your eternal servitor, yet somehow or other I have fallen into the ocean of birth and death. Please pick me up from this ocean of death and place me as one of the atoms at Your lotus feet.',
      },
      {
        sanskrit: 'nayanaṁ galad-aśru-dhārayā\nvadanaṁ gadgada-ruddhayā girā\npulakair nicitaṁ vapuḥ kadā\ntava-nāma-grahaṇe bhaviṣyati',
        translation: 'O my Lord, when will my eyes be decorated with tears of love flowing constantly when I chant Your holy name? When will my voice choke up, and when will the hairs of my body stand on end at the recitation of Your name?',
      },
      {
        sanskrit: 'yugāyitaṁ nimeṣeṇa cakṣuṣā prāvṛṣāyitam\nśūnyāyitaṁ jagat sarvaṁ govinda-viraheṇa me',
        translation: 'O Govinda! Feeling Your separation, I am considering a moment to be like twelve years or more. Tears are flowing from my eyes like torrents of rain, and I am feeling all vacant in the world in Your absence.',
      },
      {
        sanskrit: 'āśliṣya vā pāda-ratāṁ pinaṣṭu mām\nadarśanān marma-hatāṁ karotu vā\nyathā tathā vā vidadhātu lampaṭo\nmat-prāṇa-nāthas tu sa eva nāparaḥ',
        translation: 'I know no one but Kṛṣṇa as my Lord, and He shall remain so even if He handles me roughly by His embrace or makes me brokenhearted by not being present before me. He is completely free to do anything and everything, for He is always my worshipful Lord, unconditionally.',
      },
    ],
  },
  {
    id: 'tulasi-arati',
    title: 'Sri Tulasi-arati',
    author: 'Srila Bhaktivinoda Thakura',
    category: 'Arati',
    verses: [
      {
        sanskrit: 'namo namaḥ tulasī kṛṣṇa-preyasī namo namaḥ\nrādhā-kṛṣṇa-sevā pābo ei abhilāṣī',
        translation: 'O Tulasī, beloved of Kṛṣṇa, I bow down before you again and again. My desire is to obtain the service of Śrī Śrī Rādhā-Kṛṣṇa.',
      },
      {
        sanskrit: 'ye tomāra śaraṇa loy, tara vāñchā pūrṇa hoy\nkṛpā kori’ koro tāre vṛndāvana-vāsi',
        translation: 'Whoever takes shelter of you has his wishes fulfilled. Bestowing your mercy on him, you make him a resident of Vṛndāvana.',
      },
      {
        sanskrit: 'mora ei abhilāṣa, vilāsa kuñje dio vāsa\nnayana heribo sadā yugala-rūpa-rāśi',
        translation: 'My desire is that you will also grant me a residence in the pleasure groves of Śrī Vṛndāvana-dhāma. Thus, within my vision I will always behold the beautiful pastimes of Rādhā and Kṛṣṇa.',
      },
      {
        sanskrit: 'ei nivedana dhara, sakhīra anugata koro\nsevā-adhikāra diye koro nīja dāsī',
        translation: 'I beg you to make me a follower of the cowherd damsels of Vraja. Please give me the privilege of devotional service and make me your own maidservant.',
      },
      {
        sanskrit: 'dīna kṛṣṇa-dāse koy, ei yena mora hoy\nśrī-rādhā-govinda-preme sadā yena bhāsi',
        translation: 'Dīna Kṛṣṇadāsa prays, "May I always swim in the love of Śrī Rādhā and Govinda."',
      },
    ],
  },
  {
    id: 'damodarashtakam',
    title: 'Sri Damodarastakam',
    author: 'Satyavrata Muni (Padma Purana)',
    category: 'Bhajana',
    verses: [
      {
        sanskrit: 'namāmīśvaraṁ sac-cid-ānanda-rūpaṁ\nlasat-kuṇḍalaṁ gokule bhrājamānam\nyaśodā-bhiyolūkhalād dhāvamānaṁ\nparāmṛṣṭam atyantato drutya gopyā',
        translation: 'To the Supreme Lord, whose form is the embodiment of eternal existence, knowledge, and bliss, whose shark-shaped earrings are swinging to and fro, who is beautifully shining in the divine realm of Gokula, and who, due to the offense of breaking the pot of yogurt that His mother was churning into butter, is quickly running from the wooden grinding mortar in fear of Mother Yaśodā, but who has been caught from behind by her who ran after Him with greater speed—to that Supreme Lord Śrī Dāmodara, I offer my humble obeisances.',
      },
    ],
  },
  {
    id: 'bhajahu-re-mana',
    title: 'Bhajahu Re Mana Sri Nanda-nandana',
    author: 'Srila Govinda dasa Kaviraja',
    category: 'Bhajana',
    verses: [
      {
        sanskrit: 'bhajahu re mana śrī-nanda-nandana\nabhaya-caraṇāravinda re\ndurlabha mānava-janama sat-saṅge\ntaroho e bhava-sindhu re',
        translation: 'O mind, just worship the lotus feet of the son of Nanda, which make one fearless. Having obtained this rare human birth, cross over this ocean of material existence through the association of saintly persons.',
      },
    ],
  },
  {
    id: 'vaishnava-vandana',
    title: 'Sri Vaisnava-vandana',
    author: 'Srila Devakinandana dasa Thakura',
    category: 'Pranama',
    verses: [
      {
        sanskrit: 'vṛndāvana-vāsī jata vaiṣṇavera gaṇa\nprathame vandanā kori sabāra caraṇa\nnīlācala-vāsī jata mahāprabhura gaṇa\nbhūmite poḍiyā vandoṁ sabāra caraṇa',
        translation: 'First of all I offer my respectful obeisances unto the lotus feet of all the Vaiṣṇavas who reside in Vṛndāvana. Falling flat on the ground, I offer my obeisances unto the lotus feet of all the associates of Śrī Caitanya Mahāprabhu who reside in Jagannātha Purī.',
      },
    ],
  },
  {
    id: 'gaura-arati',
    title: 'Gaura Arati (Jaya Jaya Goracander)',
    category: 'Arati',
    author: 'Srila Bhaktivinoda Thakura',
    verses: [
      {
        sanskrit: '(1)\n(kiba) jaya jaya goracander aratiko sobha\njahnavi-tata-vane jaga-mana-lobha\njaga-jana-mana-lobha\n\n(First Refrain) gauranger arotik sobha jaga-jana-mana-lobha',
        translation: 'All glories, all glories to the beautiful arati ceremony of Lord Caitanya! This Gaura-arati is taking place in a grove on the banks of the Jahnavi (Ganges) and is attracting the minds of all living entities in the universe.',
      },
      {
        sanskrit: '(2)\ndakhine nitaicand, bame gadadhara\nnikate adwaita, srinivasa chatra-dhara',
        translation: 'On Lord Caitanya\'s right side is Lord Nityananda, and on His left is Sri Gadadhara. Nearby stands Sri Advaita, and Srivasa Thakura is holding an umbrella over Lord Caitanya\'s head.',
      },
      {
        sanskrit: '(3)\nbosiyache goracand ratna-simhasane\narati koren brahma-adi deva-gane',
        translation: 'Lord Caitanya has sat down upon a jeweled throne, and the demigods, headed by Lord Brahma, perform the arati ceremony.',
      },
      {
        sanskrit: '(4)\nnarahari-adi kori\' camara dhulaya\nsanjaya-mukunda-basu-ghosh-adi gaya',
        translation: 'Narahari Sarakara and other associates fan Him with camaras, and devotees headed by Sanjaya Pandita, Mukunda Datta, and Vasu Ghosha sing sweet kirtana.',
      },
      {
        sanskrit: '(5)\nsankha baje ghanta baje baje karatala\nmadhura mridanga baje parama rasala\n\n(Second Refrain) sankha baje ghanta baje madhur madhur madhur baje',
        translation: 'Conchshells, bells, and karatalas resound, and the mridangas play very sweetly. This kirtana music is supremely sweet and relishable to hear.',
      },
      {
        sanskrit: '(6)\nbahu-koti candra jini\' vadana ujjvala\ngala-dese bana-mala kore jhalamala',
        translation: 'The brilliance of Lord Caitanya\'s face conquers millions upon millions of moons, and the garland of forest flowers around His neck shines.',
      },
      {
        sanskrit: '(7)\nsiva-suka-narada preme gada-gada\nbhakativinoda dekhe gorara sampada',
        translation: 'Lord Siva, Sukadeva Gosvami, and Narada Muni are all there, and their voices are choked with the ecstasy of transcendental love. Thus Bhaktivinoda Thakura envisions the glory of Lord Sri Caitanya Mahaprabhu.',
      },
    ],
  },
  {
    id: 'ten-offenses',
    title: 'The Ten Offenses to the Holy Name',
    category: 'Pranama',
    author: 'Vyasadeva (Padma Purana)',
    verses: [
      {
        sanskrit: '1) To blaspheme the devotees who have dedicated their lives for propagating the holy name of the Lord.\n2) To consider the names of demigods like Lord Shiva or Lord Brahma to be equal to or independent of the name of Lord Vishnu.\n3) To disobey the orders of the spiritual master.\n4) To blaspheme the Vedic scriptures or scriptures in pursuance to the Vedic version.\n5) To consider the glories of chanting Hare Krishna to be an imagination.\n6) To give some interpretations to the holy name of the Lord.\n7) To commit sinful activities on the strength of the holy name.\n8) To consider the chanting of Hare Krishna as one of the auspicious ritualistic activities offered in the Vedas as fruitive activities (Karma kanda).\n9) To instruct a faithless person about the glories of the holy name.\n10) To not have complete faith in the chanting of the holy name and to maintain material attachments, even after understanding so many instructions on this matter. It is also an offense to be inattentive while chanting.',
        translation: 'vancha-kalpatarubhyas ca krpa-sindhubhya eva ca / patitanam pavanebhyo vaisnavebhyo namo namah',
      },
    ],
  },
  {
    id: 'jaya-radha-madhava',
    title: 'Jaya Radha Madhava',
    category: 'Bhajana',
    author: 'Srila Bhaktivinoda Thakura',
    verses: [
      {
        sanskrit: '(jaya) radha-madhava (jaya) kunja-bihari\n(jaya) gopi-jana-vallabha (jaya) giri-vara-dhari\n(jaya) jasoda-nandana, (jaya) braja-jana-ranjana,\n(jaya) jamuna-tira-vana-cari',
        translation: 'Krsna is the lover of Radha. He displays many amorous pastimes in the groves of Vrndavana, He is the lover of the cowherd maidens of Vraja, and the holder of the great hill named Govardhana. He is the beloved son of mother Yasoda, the delighter of the inhabitants of Vraja, and He wanders in the forests along the banks of the River Yamuna!',
      },
    ],
  },
  {
    id: 'maha-prasade-govinde',
    title: 'Maha Prasade Govinde',
    category: 'Pranama',
    author: 'Vyasadeva (Skanda Purana)',
    verses: [
      {
        sanskrit: 'maha-prasade govinde\nnama-brahmani vaisnave\nsvalpa-punyavatam rajan\nvisvaso naiva jayate',
        translation: 'O king, for those who have amassed very few pious activities, their faith in maha-prasada, in Sri Govinda, in the Holy Name and in the Vaisnava is never born.',
      },
    ],
  },
  {
    id: 'sarira-avidya-jala',
    title: 'Sarira Avidya Jala (Prasada Sevaya)',
    category: 'Bhajana',
    author: 'Srila Bhaktivinoda Thakura',
    verses: [
      {
        sanskrit: '(1)\nbhai-re!\nsarira abidya-jal, jodendriya tahe kal,\njive phele visaya-sagore\nta\'ra madhye jihwa ati, lobhamoy sudurmati,\nta\'ke jeta kathina samsare\n(2)\nkrsna baro doyamoy, koribare jihwa jay,\nswa-prasad-anna dilo bhai\nsei annamrta pao, radha-krsna-guna gao,\npreme dako caitanya-nitai',
        translation: '1) O brothers! This material body is a network of ignorance, and the senses are one\'s deadly enemies. Among the senses, the tongue is the most voracious and verily wicked; it is very difficult to conquer the tongue in this world.\n2) O brothers! Lord Krsna is very merciful—just to control the tongue He has given us the remnants of His own food! Now please eat these nectarean grains while singing the glories of Sri Sri Radha and Krsna, and in love call out "Caitanya! Nitai!"',
      },
    ],
  },
  {
    id: 'udilo-aruna-puraba-bhage',
    title: 'Udilo Aruna Puraba Bhage (Arunodaya Kirtana)',
    category: 'Bhajana',
    author: 'Srila Bhaktivinoda Thakura',
    verses: [
      {
        sanskrit: '(1)\nudilo aruna puraba-bhage,\ndwija-mani gora amani jage,\nbhakata-samuha loiya sathe,\ngela nagara-braje\n(2)\n\'tathai tathai bajalo khol,\nghana ghana tahe jhajera rol,\npreme dhala dhala sonara anga,\ncarane nupura baje\n(3)\nmukunda madhava yadava hari,\nbolena bolo re vadana bhori\',\nmiche nida-base gelo re rati,\ndivasa sarira-saje\n(4)\nemana durlabha manava-deho,\npaiya ki koro bhava na keho,\nebe na bhajile yasoda-suta,\ncarame poribe laje',
        translation: 'When the rising sun appeared in the East, the jewel of the twice-born, Lord Gaurasundara, awakened, and, taking His devotees with Him, He went all over the countryside towns and villages.',
      },
    ],
  },
  {
    id: 'jiv-jago-jiv-jago',
    title: 'Jiv Jago Jiv Jago',
    category: 'Bhajana',
    author: 'Srila Bhaktivinoda Thakura',
    verses: [
      {
        sanskrit: '(1) jiv jago, jiv jago, gauracanda bole / kota nidra yao maya-pisacira kole\n(2) bhajibo boliya ese somsara-bhitore / bhuliya rohile tumi avidyara bhore\n(3) tomare loite ami hoinu avatara / ami vina bandhu ara ke ache tomara\n(4) enechi ausadhi maya nasibaro lagi\' / hari-nama maha-mantra lao tumi magi\'\n(5) bhakativinoda prabhu-carane podiya / sei hari-nama-mantra loilo magiya',
        translation: 'Lord Gauranga is calling, "Wake up, sleeping souls! How long will you sleep in the lap of the witch called Maya? I have brought the medicine that will wipe out the disease of illusion—take this Hare Krsna maha-mantra!"',
      },
    ],
  },
  {
    id: 'adharam-madhuram',
    title: 'Adharam Madhuram (Madhurastakam)',
    category: 'Bhajana',
    author: 'Sri Vallabhacarya',
    verses: [
      {
        sanskrit: '(1) adharam madhuram vadanam madhuram / nayanam madhuram hasitam madhuram / hrdayam madhuram gamanam madhuram / madhuradhi-pater akhilam madhuram\n(2) vacanam madhuram caritam madhuram / vasanam madhuram valitam madhuram / calitam madhuram bhramitam madhuram / madhuradhi-pater akhilam madhuram\n(3) venur madhuro renur madhurah / panir madhurah padau madhurau / nrtyam madhuram sakhyam madhuram / madhuradhi-pater akhilam madhuram',
        translation: 'His lips are sweet, His face is sweet, His eyes are sweet, His smile is sweet, His heart is sweet, His gait is sweet—Everything is sweet about the Emperor of sweetness!',
      },
    ],
  },
  {
    id: 'hari-haraye-namah',
    title: 'Hari Haraye Namah Krsna Yadavaya Namah',
    category: 'Bhajana',
    author: 'Narottama Das Thakura',
    verses: [
      {
        sanskrit: '(1) hari haraye namah krsna yadavaya namah / yadavaya madhavaya kesavaya namah\n(2) gopala govinda rama sri-madhusudana / giridhari gopinatha madana-mohana\n(3) sri-caitanya-nityananda sri-advaita-sita / hari guru vaisnaba bhagavata gita\n(4) sri-rupa sanatana bhatta-raghunatha / sri-jiva gopala-bhatta dasa-raghunatha\n(5) ei chay gosair kori carana vandan / jaha hoite bighna-nas abhista-puran',
        translation: 'Hari! Obeisances to Lord Hari, unto Krsna, and Yadava. All glories to Srila Rupa Goswami, Sanatana Goswami, Raghunatha Bhatta Goswami, Jiva Goswami, Gopala Bhatta Goswami, and Raghunatha Dasa Goswami!',
      },
    ],
  },
];
