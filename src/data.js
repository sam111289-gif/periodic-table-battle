(function (global) {
  'use strict';

  /**
   * 台灣國中理化元素資料庫（v5）
   * - 簡單版 (easy)：不調整，僅 36 個常見元素中英文與符號對照（例如：鋅 ⇄ Zn / Zinc）
   * - 中階版 (medium)：36 個常見元素，加入最核心精簡大字的常見原子特性（14～18 字核心敘述）與原子序／原子量
   * - 困難版 (hard)：簡單版＋中階版＋5 大鮮明特色族共同特性判斷（含條列族特性判斷與「3 同族＋1 不同族」找異類題型）
   */
  const ELEMENTS_DB = [
    // === 常見元素（前 20 號）===
    {
      atomicNumber: 1, symbol: 'H', enName: 'Hydrogen', zhName: '氫',
      atomicMass: 1, group: '1A（非金屬特例）', tier: 'common',
      properties: '宇宙最多、最輕可燃氣體，燃燒生水'
    },
    {
      atomicNumber: 2, symbol: 'He', enName: 'Helium', zhName: '氦',
      atomicMass: 4, group: '8A 惰性氣體', tier: 'common',
      properties: '次輕且不可燃，填氣球飛船最安全'
    },
    {
      atomicNumber: 3, symbol: 'Li', enName: 'Lithium', zhName: '鋰',
      atomicMass: 7, group: '1A 鹼金屬', tier: 'common',
      properties: '最輕金屬，手機與電動車電池電極'
    },
    {
      atomicNumber: 4, symbol: 'Be', enName: 'Beryllium', zhName: '鈹',
      atomicMass: 9, group: '2A 鹼土金屬', tier: 'common',
      properties: '質輕堅硬輕金屬，航太與 X 光視窗'
    },
    {
      atomicNumber: 5, symbol: 'B', enName: 'Boron', zhName: '硼',
      atomicMass: 11, group: '3A 硼族', tier: 'common',
      properties: '類金屬，製耐熱玻璃與清潔劑原料'
    },
    {
      atomicNumber: 6, symbol: 'C', enName: 'Carbon', zhName: '碳',
      atomicMass: 12, group: '4A 碳族', tier: 'common',
      properties: '有機物骨架，具鑽石與石墨異形體'
    },
    {
      atomicNumber: 7, symbol: 'N', enName: 'Nitrogen', zhName: '氮',
      atomicMass: 14, group: '5A 氮族', tier: 'common',
      properties: '占空氣近五分之四，食品包裝防氧化'
    },
    {
      atomicNumber: 8, symbol: 'O', enName: 'Oxygen', zhName: '氧',
      atomicMass: 16, group: '6A 氧族', tier: 'common',
      properties: '地殼含量最多，占空氣五分之一助燃'
    },
    {
      atomicNumber: 9, symbol: 'F', enName: 'Fluorine', zhName: '氟',
      atomicMass: 19, group: '7A 鹵素', tier: 'common',
      properties: '活性最強非金屬毒氣，牙膏防蛀牙'
    },
    {
      atomicNumber: 10, symbol: 'Ne', enName: 'Neon', zhName: '氖',
      atomicMass: 20, group: '8A 惰性氣體', tier: 'common',
      properties: '通電發紅橙光，經典霓虹燈填充氣'
    },
    {
      atomicNumber: 11, symbol: 'Na', enName: 'Sodium', zhName: '鈉',
      atomicMass: 23, group: '1A 鹼金屬', tier: 'common',
      properties: '質軟存礦物油，遇水劇烈反應呈鹼性'
    },
    {
      atomicNumber: 12, symbol: 'Mg', enName: 'Magnesium', zhName: '鎂',
      atomicMass: 24, group: '2A 鹼土金屬', tier: 'common',
      properties: '燃燒發強烈白光，仙女棒與葉綠素心'
    },
    {
      atomicNumber: 13, symbol: 'Al', enName: 'Aluminum', zhName: '鋁',
      atomicMass: 27, group: '3A 硼族', tier: 'common',
      properties: '地殼最多金屬，緻密氧化膜防內部鏽'
    },
    {
      atomicNumber: 14, symbol: 'Si', enName: 'Silicon', zhName: '矽',
      atomicMass: 28, group: '4A 碳族', tier: 'common',
      properties: '地殼第二多，半導體晶片與石英成分'
    },
    {
      atomicNumber: 15, symbol: 'P', enName: 'Phosphorus', zhName: '磷',
      atomicMass: 31, group: '5A 氮族', tier: 'common',
      properties: '分白紅兩種，燃點低用於火柴盒側面'
    },
    {
      atomicNumber: 16, symbol: 'S', enName: 'Sulfur', zhName: '硫',
      atomicMass: 32, group: '6A 氧族', tier: 'common',
      properties: '淡黃脆固體，產於火山口燃燒具臭味'
    },
    {
      atomicNumber: 17, symbol: 'Cl', enName: 'Chlorine', zhName: '氯',
      atomicMass: 35.5, group: '7A 鹵素', tier: 'common',
      properties: '黃綠劇毒氣體，自來水殺菌與漂白劑'
    },
    {
      atomicNumber: 18, symbol: 'Ar', enName: 'Argon', zhName: '氬',
      atomicMass: 40, group: '8A 惰性氣體', tier: 'common',
      properties: '空氣最多鈍氣，填白熾燈泡防燈絲鏽'
    },
    {
      atomicNumber: 19, symbol: 'K', enName: 'Potassium', zhName: '鉀',
      atomicMass: 39, group: '1A 鹼金屬', tier: 'common',
      properties: '極活潑存礦物油，遇水劇烈冒紫紅焰'
    },
    {
      atomicNumber: 20, symbol: 'Ca', enName: 'Calcium', zhName: '鈣',
      atomicMass: 40, group: '2A 鹼土金屬', tier: 'common',
      properties: '骨骼牙齒主金屬，石灰岩大理石成分'
    },

    // === 常見元素（國中理化必考常見金屬與非金屬 16 個）===
    {
      atomicNumber: 24, symbol: 'Cr', enName: 'Chromium', zhName: '鉻',
      atomicMass: 52, group: '過渡元素', tier: 'common',
      properties: '極堅硬銀白，電鍍水龍頭與製不鏽鋼'
    },
    {
      atomicNumber: 25, symbol: 'Mn', enName: 'Manganese', zhName: '錳',
      atomicMass: 55, group: '過渡元素', tier: 'common',
      properties: '黑色二氧化物作雙氧水製氧催化劑'
    },
    {
      atomicNumber: 26, symbol: 'Fe', enName: 'Iron', zhName: '鐵',
      atomicMass: 56, group: '過渡元素', tier: 'common',
      properties: '具強磁性工業骨幹，潮濕生紅褐疏鏽'
    },
    {
      atomicNumber: 28, symbol: 'Ni', enName: 'Nickel', zhName: '鎳',
      atomicMass: 59, group: '過渡元素', tier: 'common',
      properties: '具磁性抗腐蝕，鑄硬幣與不鏽鋼電池'
    },
    {
      atomicNumber: 29, symbol: 'Cu', enName: 'Copper', zhName: '銅',
      atomicMass: 63.5, group: '過渡元素', tier: 'common',
      properties: '紅棕色金屬，導電僅次於銀常用電線'
    },
    {
      atomicNumber: 30, symbol: 'Zn', enName: 'Zinc', zhName: '鋅',
      atomicMass: 65, group: '過渡元素', tier: 'common',
      properties: '常鍍於鋼板表面防鏽，乾電池負極殼'
    },
    {
      atomicNumber: 35, symbol: 'Br', enName: 'Bromine', zhName: '溴',
      atomicMass: 80, group: '7A 鹵素', tier: 'common',
      properties: '常溫唯一液態非金屬，暗紅棕易揮發'
    },
    {
      atomicNumber: 47, symbol: 'Ag', enName: 'Silver', zhName: '銀',
      atomicMass: 108, group: '過渡元素', tier: 'common',
      properties: '金屬導電導熱最佳，遇硫化物易變黑'
    },
    {
      atomicNumber: 50, symbol: 'Sn', enName: 'Tin', zhName: '錫',
      atomicMass: 119, group: '4A 碳族', tier: 'common',
      properties: '熔點低無毒，鍍罐頭（馬口鐵）與焊料'
    },
    {
      atomicNumber: 53, symbol: 'I', enName: 'Iodine', zhName: '碘',
      atomicMass: 127, group: '7A 鹵素', tier: 'common',
      properties: '紫黑固體易昇華，溶液遇澱粉變藍黑'
    },
    {
      atomicNumber: 56, symbol: 'Ba', enName: 'Barium', zhName: '鋇',
      atomicMass: 137, group: '2A 鹼土金屬', tier: 'common',
      properties: '硫酸鹽難溶阻 X 光，腸胃攝影顯影劑'
    },
    {
      atomicNumber: 74, symbol: 'W', enName: 'Tungsten', zhName: '鎢',
      atomicMass: 184, group: '過渡元素', tier: 'common',
      properties: '金屬中熔點最高，白熾燈泡發光燈絲'
    },
    {
      atomicNumber: 78, symbol: 'Pt', enName: 'Platinum', zhName: '鉑',
      atomicMass: 195, group: '過渡元素', tier: 'common',
      properties: '俗稱白金極穩定，汽車觸媒與惰電極'
    },
    {
      atomicNumber: 79, symbol: 'Au', enName: 'Gold', zhName: '金',
      atomicMass: 197, group: '過渡元素', tier: 'common',
      properties: '黃色貴重元素，延展性居冠不易生鏽'
    },
    {
      atomicNumber: 80, symbol: 'Hg', enName: 'Mercury', zhName: '汞',
      atomicMass: 201, group: '過渡元素', tier: 'common',
      properties: '常溫唯一液態金屬，俗稱水銀具毒性'
    },
    {
      atomicNumber: 82, symbol: 'Pb', enName: 'Lead', zhName: '鉛',
      atomicMass: 207, group: '4A 碳族', tier: 'common',
      properties: '密度大質軟重金屬，蓄電池與防輻射'
    },

    // === 進階／不常見元素（14 個：僅於困難版加入，嚴禁考原子序與原子量）===
    {
      atomicNumber: 31, symbol: 'Ga', enName: 'Gallium', zhName: '鎵',
      atomicMass: 70, group: '3A 硼族', tier: 'uncommon',
      properties: '熔點約 30°C 掌心即融，LED 半導體'
    },
    {
      atomicNumber: 33, symbol: 'As', enName: 'Arsenic', zhName: '砷',
      atomicMass: 75, group: '5A 氮族', tier: 'uncommon',
      properties: '劇毒類金屬，氧化物即俗稱「砒霜」'
    },
    {
      atomicNumber: 34, symbol: 'Se', enName: 'Selenium', zhName: '硒',
      atomicMass: 79, group: '6A 氧族', tier: 'uncommon',
      properties: '具光電導效應，常用於影印機感光鼓'
    },
    {
      atomicNumber: 36, symbol: 'Kr', enName: 'Krypton', zhName: '氪',
      atomicMass: 84, group: '8A 惰性氣體', tier: 'uncommon',
      properties: '無色惰性氣體，高速閃光燈與跑道燈'
    },
    {
      atomicNumber: 37, symbol: 'Rb', enName: 'Rubidium', zhName: '銣',
      atomicMass: 85, group: '1A 鹼金屬', tier: 'uncommon',
      properties: '極活潑軟金屬，空氣自燃、製原子鐘'
    },
    {
      atomicNumber: 38, symbol: 'Sr', enName: 'Strontium', zhName: '鍶',
      atomicMass: 88, group: '2A 鹼土金屬', tier: 'uncommon',
      properties: '焰色呈鮮豔深紅，紅色煙火與信號彈'
    },
    {
      atomicNumber: 22, symbol: 'Ti', enName: 'Titanium', zhName: '鈦',
      atomicMass: 48, group: '過渡元素', tier: 'uncommon',
      properties: '質輕高強抗蝕，航太機身與人工關節'
    },
    {
      atomicNumber: 27, symbol: 'Co', enName: 'Cobalt', zhName: '鈷',
      atomicMass: 59, group: '過渡元素', tier: 'uncommon',
      properties: '具強磁性，氯化試紙乾藍濕粉測水分'
    },
    {
      atomicNumber: 54, symbol: 'Xe', enName: 'Xenon', zhName: '氙',
      atomicMass: 131, group: '8A 惰性氣體', tier: 'uncommon',
      properties: '較重鈍氣，高亮度汽車頭燈與放映燈'
    },
    {
      atomicNumber: 55, symbol: 'Cs', enName: 'Cesium', zhName: '銫',
      atomicMass: 133, group: '1A 鹼金屬', tier: 'uncommon',
      properties: '金黃超活潑遇水爆，定義國際「秒」'
    },
    {
      atomicNumber: 85, symbol: 'At', enName: 'Astatine', zhName: '砈',
      atomicMass: 210, group: '7A 鹵素', tier: 'uncommon',
      properties: '地殼最稀有天然放射性鹵素，半衰短'
    },
    {
      atomicNumber: 86, symbol: 'Rn', enName: 'Radon', zhName: '氡',
      atomicMass: 222, group: '8A 惰性氣體', tier: 'uncommon',
      properties: '放射性無色重鈍氣，易積聚地下室'
    },
    {
      atomicNumber: 88, symbol: 'Ra', enName: 'Radium', zhName: '鐳',
      atomicMass: 226, group: '2A 鹼土金屬', tier: 'uncommon',
      properties: '居禮夫婦發現強放射性，暗處發藍光'
    },
    {
      atomicNumber: 92, symbol: 'U', enName: 'Uranium', zhName: '鈾',
      atomicMass: 238, group: '錒系元素', tier: 'uncommon',
      properties: '高密度放射性重金屬，核電廠主燃料'
    }
  ];

  /**
   * 困難版專屬：5 大鮮明特色族之共同特性資料庫
   * 採「價電子與離子／化學活性／物理性質」結構化條列，文字精簡且絕不洩漏族名
   */
  const GROUP_PROPERTIES_DB = [
    {
      id: 'G_1A',
      shortCode: '1A',
      group: '1A 族（第 1 族／鹼金屬）',
      matchGroup: '1A 鹼金屬',
      enLabel: 'Alkali Metals',
      membersNote: '鋰 Li、鈉 Na、鉀 K、銣 Rb、銫 Cs（不含非金屬氫 H）',
      traits: [
        '價電子數皆為 1，極易形成 +1 價陽離子',
        '活性極大（強還原劑），須隔絕空氣、遇水劇烈呈強鹼',
        '物理性質：質軟、密度極小、熔點與沸點低'
      ],
      shortTrait: '價電子1（+1價）／活性極大遇水強鹼／密度小、熔沸點低'
    },
    {
      id: 'G_2A',
      shortCode: '2A',
      group: '2A 族（第 2 族／鹼土金屬）',
      matchGroup: '2A 鹼土金屬',
      enLabel: 'Alkaline Earth Metals',
      membersNote: '鈹 Be、鎂 Mg、鈣 Ca、鍶 Sr、鋇 Ba、鐳 Ra',
      traits: [
        '價電子數皆為 2，易失電子形成 +2 價陽離子',
        '活性次於第 1 族，遇水反應較溫和並呈鹼性',
        '碳酸鹽多難溶於水，常見於地殼礦石與硬水'
      ],
      shortTrait: '價電子2（+2價）／遇水溫和呈鹼／碳酸鹽多難溶於水'
    },
    {
      id: 'G_7A',
      shortCode: '7A',
      group: '7A 族（第 17 族／鹵素）',
      matchGroup: '7A 鹵素',
      enLabel: 'Halogens',
      membersNote: '氟 F、氯 Cl、溴 Br、碘 I、砈 At',
      traits: [
        '價電子數皆為 7，極易得電子形成 -1 價陰離子',
        '活性極強非金屬（強氧化劑），具毒性、易與金屬成鹽',
        '常溫隨原子序增大，依序呈氣、液、固三態變化'
      ],
      shortTrait: '價電子7（-1價）／強氧化劑有毒成鹽／常溫呈氣液固三態'
    },
    {
      id: 'G_8A',
      shortCode: '8A',
      group: '8A 族（第 18 族／惰性氣體）',
      matchGroup: '8A 惰性氣體',
      enLabel: 'Noble Gases',
      membersNote: '氦 He、氖 Ne、氬 Ar、氪 Kr、氙 Xe、氡 Rn',
      traits: [
        '最外層電子全滿（八隅體／2e⁻），極不易得失電子',
        '化學性質極度安定，幾乎不與其他元素反應',
        '常溫皆為無色無味單原子氣體，常用作保護氣與霓虹燈'
      ],
      shortTrait: '最外層電子全滿／化性極安定不反應／無色單原子氣體'
    },
    {
      id: 'G_TM',
      shortCode: 'B族',
      group: '過渡元素（第 3～12 族）',
      matchGroup: '過渡元素',
      enLabel: 'Transition Metals',
      membersNote: '鐵 Fe、銅 Cu、鋅 Zn、銀 Ag、金 Au、汞 Hg、鎢 W 等',
      traits: [
        '位於週期表中央區域，成員全為金屬元素',
        '具多種氧化價數，化合物常帶色彩並常作催化劑',
        '密度大、熔沸點普遍偏高，導電導熱佳、適合製合金'
      ],
      shortTrait: '中央區全金屬／多變價數常作催化劑／高密度高熔沸點'
    }
  ];

  // 難度定義中繼資料
  const DIFFICULTY_META = {
    easy: {
      id: 'easy',
      badge: '🟢 簡單版',
      title: '簡單版｜常見元素中英文對照',
      summary: '僅測驗 36 個常見元素的中英文與符號對照（例如：鋅 ⇄ Zn / Zinc），適合基礎暖身與符號熟記。'
    },
    medium: {
      id: 'medium',
      badge: '🟡 中階版',
      title: '中階版｜加入精簡大字原子特性',
      summary: '以 36 個常見元素為範圍，在中英文對照外，加入「最核心精簡大字之原子特性」與「原子序／原子量」綜合測驗。'
    },
    hard: {
      id: 'hard',
      badge: '🔴 困難版',
      title: '困難版｜加入族共同特性與找異類',
      summary: '包含簡單版＋中階版，並加入 5 大鮮明特色族（1A、2A、7A、8A、過渡元素）之「共同特性判斷」與「3 同族＋1 不同族」找異類挑戰！'
    }
  };

  // 輔助工具函式
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickRandom(arr, count) {
    return shuffleArray(arr).slice(0, count);
  }

  function formatEn(el) {
    return el.symbol + ' / ' + el.enName;
  }

  function formatZhEn(el) {
    return el.zhName + '（' + el.symbol + ' / ' + el.enName + '）';
  }

  const ALL_GROUPS = Array.from(new Set(ELEMENTS_DB.map(function (e) { return e.group; })));

  // 各難度合法題型集合
  const EASY_TYPES = ['zh_to_en', 'en_to_zh'];
  const MEDIUM_EXTRA_TYPES = [
    'prop_to_elem',
    'elem_to_prop',
    'num_to_elem',
    'elem_to_num',
    'elem_to_mass',
    'mass_to_elem'
  ];
  const HARD_ELEM_GROUP_TYPES = ['elem_to_group'];
  const HARD_GROUP_SHARED_TYPES = [
    'group_prop_to_group',
    'group_to_group_prop',
    'group_odd_one_out',
    'group_prop_to_elem'
  ];
  const COMMON_ONLY_TYPES = ['num_to_elem', 'elem_to_num', 'elem_to_mass', 'mass_to_elem'];

  /**
   * 依據目標元素與題型生成單一無歧義選擇題
   */
  function createQuestionForElement(target, pool, forcedType, difficulty) {
    const mode = difficulty || 'medium';
    let allowedTypes;

    if (mode === 'easy') {
      allowedTypes = EASY_TYPES.slice();
    } else if (mode === 'medium') {
      allowedTypes = target.tier === 'common'
        ? EASY_TYPES.concat(MEDIUM_EXTRA_TYPES)
        : EASY_TYPES.concat(['prop_to_elem', 'elem_to_prop']);
    } else {
      allowedTypes = target.tier === 'common'
        ? EASY_TYPES.concat(MEDIUM_EXTRA_TYPES, HARD_ELEM_GROUP_TYPES)
        : EASY_TYPES.concat(['prop_to_elem', 'elem_to_prop'], HARD_ELEM_GROUP_TYPES);
    }

    let qType = forcedType && allowedTypes.indexOf(forcedType) !== -1
      ? forcedType
      : allowedTypes[Math.floor(Math.random() * allowedTypes.length)];

    // 雙重保險：嚴格攔截不常見元素考原子序／原子量
    if (target.tier !== 'common' && COMMON_ONLY_TYPES.indexOf(qType) !== -1) {
      qType = EASY_TYPES[Math.floor(Math.random() * EASY_TYPES.length)];
    }

    const others = pool.filter(function (e) { return e.symbol !== target.symbol; });
    const commonOthers = ELEMENTS_DB.filter(function (e) {
      return e.tier === 'common' && e.symbol !== target.symbol;
    });

    let promptTypeLabel = '';
    let promptMain = '';
    let promptSub = '';
    let options = [];
    let answerDisplay = '';

    if (qType === 'zh_to_en') {
      promptTypeLabel = '中文 ➔ 元素符號與英文';
      promptMain = target.zhName;
      promptSub = '選出對應的元素符號與英文全名';
      const distractors = pickRandom(others, 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.symbol,
          subLabel: e.enName,
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = formatEn(target);
    } else if (qType === 'en_to_zh') {
      promptTypeLabel = '元素符號與英文 ➔ 中文';
      promptMain = target.symbol;
      promptSub = target.enName;
      const distractors = pickRandom(others, 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.zhName,
          subLabel: '',
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = target.zhName;
    } else if (qType === 'elem_to_group') {
      promptTypeLabel = '元素 ➔ 第幾族';
      promptMain = target.zhName;
      promptSub = formatEn(target);
      const otherGroups = ALL_GROUPS.filter(function (g) { return g !== target.group; });
      const chosenGroups = pickRandom(otherGroups, 3);
      options = [target.group].concat(chosenGroups).map(function (g) {
        return {
          label: g,
          subLabel: '',
          isCorrect: g === target.group
        };
      });
      answerDisplay = target.group;
    } else if (qType === 'prop_to_elem') {
      promptTypeLabel = '原子特性 ➔ 對應元素';
      promptMain = target.properties;
      promptSub = '依據核心特性選出對應元素';
      const distractors = pickRandom(others, 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.zhName,
          subLabel: formatEn(e),
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = formatZhEn(target);
    } else if (qType === 'elem_to_prop') {
      promptTypeLabel = '元素 ➔ 原子特性';
      promptMain = target.zhName;
      promptSub = formatEn(target);
      const distractors = pickRandom(others, 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.properties,
          subLabel: '',
          isCorrect: e.symbol === target.symbol,
          isLongText: true
        };
      });
      answerDisplay = target.properties;
    } else if (qType === 'num_to_elem') {
      promptTypeLabel = '原子序 ➔ 對應元素';
      promptMain = '原子序 ' + target.atomicNumber;
      promptSub = '選出對應的中文與英文元素';
      const sortedNearby = commonOthers.slice().sort(function (a, b) {
        return Math.abs(a.atomicNumber - target.atomicNumber) - Math.abs(b.atomicNumber - target.atomicNumber);
      });
      const distractors = pickRandom(sortedNearby.slice(0, 10), 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.zhName,
          subLabel: formatEn(e),
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = formatZhEn(target);
    } else if (qType === 'elem_to_num') {
      promptTypeLabel = '元素 ➔ 原子序';
      promptMain = target.zhName;
      promptSub = formatEn(target);
      const sortedNearby = commonOthers.slice().sort(function (a, b) {
        return Math.abs(a.atomicNumber - target.atomicNumber) - Math.abs(b.atomicNumber - target.atomicNumber);
      });
      const distractors = pickRandom(sortedNearby.slice(0, 10), 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: String(e.atomicNumber),
          subLabel: '號元素',
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = '原子序 ' + target.atomicNumber;
    } else if (qType === 'elem_to_mass') {
      promptTypeLabel = '元素 ➔ 原子量';
      promptMain = target.zhName;
      promptSub = formatEn(target);
      const diffMassOthers = commonOthers.filter(function (e) {
        return e.atomicMass !== target.atomicMass;
      });
      const uniqueByMass = [];
      const seenMass = {};
      seenMass[String(target.atomicMass)] = true;
      const sortedNearby = diffMassOthers.slice().sort(function (a, b) {
        return Math.abs(a.atomicMass - target.atomicMass) - Math.abs(b.atomicMass - target.atomicMass);
      });
      for (let i = 0; i < sortedNearby.length; i++) {
        const key = String(sortedNearby[i].atomicMass);
        if (!seenMass[key]) {
          seenMass[key] = true;
          uniqueByMass.push(sortedNearby[i]);
        }
      }
      const distractors = pickRandom(uniqueByMass.slice(0, 10), 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: String(e.atomicMass),
          subLabel: '原子量',
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = '原子量 ' + target.atomicMass;
    } else if (qType === 'mass_to_elem') {
      promptTypeLabel = '原子量 ➔ 對應元素';
      promptMain = '原子量 ' + target.atomicMass;
      promptSub = '選出對應的常見元素';
      const diffMassOthers = commonOthers.filter(function (e) {
        return e.atomicMass !== target.atomicMass;
      });
      const sortedNearby = diffMassOthers.slice().sort(function (a, b) {
        return Math.abs(a.atomicMass - target.atomicMass) - Math.abs(b.atomicMass - target.atomicMass);
      });
      const distractors = pickRandom(sortedNearby.slice(0, 10), 3);
      options = [target].concat(distractors).map(function (e) {
        return {
          label: e.zhName,
          subLabel: formatEn(e),
          isCorrect: e.symbol === target.symbol
        };
      });
      answerDisplay = formatZhEn(target);
    }

    const baseInfo = target.tier === 'common'
      ? '原子序 ' + target.atomicNumber + '｜原子量 ' + target.atomicMass + '｜' + target.group
      : '進階元素｜' + target.group;

    return {
      uid: target.symbol + '_' + qType + '_' + Math.random().toString(36).slice(2, 8),
      summaryKind: 'element',
      summaryKey: target.symbol,
      elementSymbol: target.symbol,
      elementZh: target.zhName,
      elementEn: target.enName,
      elementAtomicNumber: target.atomicNumber,
      elementAtomicMass: target.atomicMass,
      elementGroup: target.group,
      tier: target.tier,
      qType: qType,
      promptTypeLabel: promptTypeLabel,
      promptMain: promptMain,
      promptSub: promptSub,
      promptTraits: null,
      isPropPrompt: qType === 'prop_to_elem',
      isOddOut: false,
      answerDisplay: answerDisplay,
      elementSummary: formatZhEn(target) + '（' + baseInfo + '）',
      elementProperties: target.properties,
      options: shuffleArray(options)
    };
  }

  /**
   * 困難版專屬：生成「5 大特色族共同特性」題目
   * 支援四種高鑑別題型：
   *  1. group_prop_to_group：條列族共同特性（價電子／化性／物性） ➔ 第幾族
   *  2. group_to_group_prop：第幾族 ➔ 精簡大字族共同特性
   *  3. group_odd_one_out  ：顯示第幾族＋族特性，選項為「3 同族 ＋ 1 不同族」，找出不同族！
   *  4. group_prop_to_elem ：條列族共同特性 ➔ 選出同族代表元素（1 同族 ＋ 3 不同族）
   */
  function createGroupSharedPropertyQuestion(targetGroup, forcedType) {
    let qType = forcedType && HARD_GROUP_SHARED_TYPES.indexOf(forcedType) !== -1
      ? forcedType
      : null;

    if (!qType) {
      // 權重：找不同族（35%）、族特性➔第幾族（30%）、第幾族➔族特性（20%）、族特性➔代表元素（15%）
      const r = Math.random();
      if (r < 0.35) qType = 'group_odd_one_out';
      else if (r < 0.65) qType = 'group_prop_to_group';
      else if (r < 0.85) qType = 'group_to_group_prop';
      else qType = 'group_prop_to_elem';
    }

    const otherGroups = GROUP_PROPERTIES_DB.filter(function (g) { return g.id !== targetGroup.id; });
    const fullTraitText = targetGroup.traits.join('；');

    if (qType === 'group_prop_to_group') {
      const distractors = pickRandom(otherGroups, 3);
      const options = [targetGroup].concat(distractors).map(function (g) {
        return {
          label: g.group,
          subLabel: g.enLabel,
          isCorrect: g.id === targetGroup.id
        };
      });

      return {
        uid: targetGroup.id + '_' + qType + '_' + Math.random().toString(36).slice(2, 8),
        summaryKind: 'group',
        summaryKey: targetGroup.id,
        elementSymbol: targetGroup.shortCode,
        elementZh: targetGroup.group,
        elementEn: targetGroup.enLabel,
        elementAtomicNumber: 900 + GROUP_PROPERTIES_DB.indexOf(targetGroup),
        elementAtomicMass: null,
        elementGroup: '代表成員：' + targetGroup.membersNote,
        tier: 'group',
        qType: qType,
        promptTypeLabel: '族共同特性 ➔ 第幾族',
        promptMain: '',
        promptSub: '判斷上述共同特性屬於哪一族',
        promptTraits: targetGroup.traits.slice(),
        isPropPrompt: false,
        isOddOut: false,
        answerDisplay: targetGroup.group,
        elementSummary: targetGroup.group + '（' + targetGroup.membersNote + '）',
        elementProperties: fullTraitText,
        options: shuffleArray(options)
      };
    }

    if (qType === 'group_to_group_prop') {
      const distractors = pickRandom(otherGroups, 3);
      const options = [targetGroup].concat(distractors).map(function (g) {
        return {
          label: g.shortTrait,
          subLabel: '',
          isCorrect: g.id === targetGroup.id,
          isLongText: true
        };
      });

      return {
        uid: targetGroup.id + '_' + qType + '_' + Math.random().toString(36).slice(2, 8),
        summaryKind: 'group',
        summaryKey: targetGroup.id,
        elementSymbol: targetGroup.shortCode,
        elementZh: targetGroup.group,
        elementEn: targetGroup.enLabel,
        elementAtomicNumber: 900 + GROUP_PROPERTIES_DB.indexOf(targetGroup),
        elementAtomicMass: null,
        elementGroup: '代表成員：' + targetGroup.membersNote,
        tier: 'group',
        qType: qType,
        promptTypeLabel: '第幾族 ➔ 族共同特性',
        promptMain: targetGroup.group,
        promptSub: targetGroup.enLabel,
        promptTraits: null,
        isPropPrompt: false,
        isOddOut: false,
        answerDisplay: targetGroup.shortTrait,
        elementSummary: targetGroup.group + '（' + targetGroup.membersNote + '）',
        elementProperties: fullTraitText,
        options: shuffleArray(options)
      };
    }

    if (qType === 'group_odd_one_out') {
      // 3 個同族元素 ＋ 1 個不同族元素（異類＝正解），1A 族自動排除非金屬特例氫 H
      const sameGroupPool = ELEMENTS_DB.filter(function (e) {
        return e.group === targetGroup.matchGroup;
      });
      const diffGroupPool = ELEMENTS_DB.filter(function (e) {
        if (e.group === targetGroup.matchGroup) return false;
        if (targetGroup.matchGroup === '1A 鹼金屬' && e.symbol === 'H') return false;
        return true;
      });

      const threeSame = pickRandom(sameGroupPool, 3);
      const oneOdd = pickRandom(diffGroupPool, 1)[0];

      const options = threeSame.map(function (e) {
        return {
          label: e.zhName,
          subLabel: formatEn(e),
          isCorrect: false
        };
      }).concat([{
        label: oneOdd.zhName,
        subLabel: formatEn(oneOdd),
        isCorrect: true
      }]);

      return {
        uid: targetGroup.id + '_odd_' + oneOdd.symbol + '_' + Math.random().toString(36).slice(2, 7),
        summaryKind: 'group',
        summaryKey: targetGroup.id,
        elementSymbol: targetGroup.shortCode,
        elementZh: targetGroup.group,
        elementEn: targetGroup.enLabel,
        elementAtomicNumber: 900 + GROUP_PROPERTIES_DB.indexOf(targetGroup),
        elementAtomicMass: null,
        elementGroup: '代表成員：' + targetGroup.membersNote,
        tier: 'group',
        qType: qType,
        promptTypeLabel: '❌ 找出「不同族」元素',
        promptMain: targetGroup.group,
        promptSub: '下方 3 個同族，請選出唯一「不同族」者！',
        promptTraits: targetGroup.traits.slice(),
        isPropPrompt: false,
        isOddOut: true,
        answerDisplay: formatZhEn(oneOdd) + '（屬 ' + oneOdd.group + '，非 ' + targetGroup.matchGroup + '）',
        elementSummary: targetGroup.group + '（' + targetGroup.membersNote + '）',
        elementProperties: fullTraitText,
        options: shuffleArray(options)
      };
    }

    // group_prop_to_elem：由族共同特性選出屬於該族的代表元素（1 同族 ＋ 3 不同族）
    const groupMembers = ELEMENTS_DB.filter(function (e) { return e.group === targetGroup.matchGroup; });
    const targetElem = pickRandom(groupMembers, 1)[0];
    const nonGroupMembers = ELEMENTS_DB.filter(function (e) {
      if (e.group === targetGroup.matchGroup) return false;
      if (targetGroup.matchGroup === '1A 鹼金屬' && e.symbol === 'H') return false;
      return true;
    });
    const distractors = pickRandom(nonGroupMembers, 3);
    const options = [targetElem].concat(distractors).map(function (e) {
      return {
        label: e.zhName,
        subLabel: formatEn(e),
        isCorrect: e.symbol === targetElem.symbol
      };
    });

    const baseInfo = targetElem.tier === 'common'
      ? '原子序 ' + targetElem.atomicNumber + '｜原子量 ' + targetElem.atomicMass + '｜' + targetElem.group
      : '進階元素｜' + targetElem.group;

    return {
      uid: targetElem.symbol + '_' + qType + '_' + Math.random().toString(36).slice(2, 8),
      summaryKind: 'element',
      summaryKey: targetElem.symbol,
      elementSymbol: targetElem.symbol,
      elementZh: targetElem.zhName,
      elementEn: targetElem.enName,
      elementAtomicNumber: targetElem.atomicNumber,
      elementAtomicMass: targetElem.atomicMass,
      elementGroup: targetElem.group,
      tier: targetElem.tier,
      qType: qType,
      promptTypeLabel: '族共同特性 ➔ 同族元素',
      promptMain: '',
      promptSub: '選出符合上述共同特性的代表元素',
      promptTraits: targetGroup.traits.slice(),
      isPropPrompt: false,
      isOddOut: false,
      answerDisplay: formatZhEn(targetElem) + '（' + targetGroup.group + '）',
      elementSummary: formatZhEn(targetElem) + '（' + baseInfo + '）',
      elementProperties: targetElem.properties + '｜同族：' + targetGroup.shortTrait,
      options: shuffleArray(options)
    };
  }

  /**
   * 複製題目並將 4 個選項重新洗牌（讓兩隊選項位置各自獨立，防偷看）
   */
  function cloneQuestionWithShuffledOptions(q) {
    return Object.assign({}, q, {
      options: shuffleArray(q.options.map(function (o) { return Object.assign({}, o); }))
    });
  }

  /**
   * 建立本場比賽的雙隊題目佇列：
   * 依 difficulty（'easy' | 'medium' | 'hard'）生成相同標準題池，再為兩隊分別獨立洗牌
   */
  function buildMatchDecks(difficulty, deckSize) {
    const mode = (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard')
      ? difficulty
      : 'easy';
    const targetSize = deckSize || 70;
    const commonPool = ELEMENTS_DB.filter(function (e) { return e.tier === 'common'; });
    const fullPool = ELEMENTS_DB.slice();
    const activePool = mode === 'hard' ? fullPool : commonPool;

    const sharedMasterQuestions = [];
    let cursorPool = shuffleArray(activePool);
    let idx = 0;
    let groupCursor = shuffleArray(GROUP_PROPERTIES_DB);
    let gIdx = 0;

    for (let i = 0; i < targetSize; i++) {
      if (mode === 'easy') {
        // 簡單版維持不變：36 常見元素均衡交替「中➔英符」與「英符➔中」
        if (idx >= cursorPool.length) {
          cursorPool = shuffleArray(commonPool);
          idx = 0;
        }
        const el = cursorPool[idx++];
        const forced = i % 2 === 0 ? 'zh_to_en' : 'en_to_zh';
        sharedMasterQuestions.push(createQuestionForElement(el, commonPool, forced, 'easy'));
      } else if (mode === 'medium') {
        // 中階版：簡單版＋精簡大字常見原子特性（50% 特性、25% 原子序量、25% 中英對照）
        if (idx >= cursorPool.length) {
          cursorPool = shuffleArray(commonPool);
          idx = 0;
        }
        const el = cursorPool[idx++];
        const r = Math.random();
        let forced;
        if (r < 0.50) {
          forced = Math.random() < 0.55 ? 'prop_to_elem' : 'elem_to_prop';
        } else if (r < 0.75) {
          const numTypes = ['num_to_elem', 'elem_to_num', 'elem_to_mass', 'mass_to_elem'];
          forced = numTypes[Math.floor(Math.random() * numTypes.length)];
        } else {
          forced = Math.random() < 0.5 ? 'zh_to_en' : 'en_to_zh';
        }
        sharedMasterQuestions.push(createQuestionForElement(el, commonPool, forced, 'medium'));
      } else {
        // 困難版：簡單版＋中階版＋五大鮮明族共同特性判斷與找不同族（45% 族共同特性含找異類、10% 元素➔第幾族、30% 原子特性與數值、15% 中英對照）
        const r = Math.random();
        if (r < 0.45) {
          if (gIdx >= groupCursor.length) {
            groupCursor = shuffleArray(GROUP_PROPERTIES_DB);
            gIdx = 0;
          }
          const grp = groupCursor[gIdx++];
          sharedMasterQuestions.push(createGroupSharedPropertyQuestion(grp));
        } else {
          if (idx >= cursorPool.length) {
            cursorPool = shuffleArray(fullPool);
            idx = 0;
          }
          const el = cursorPool[idx++];
          let forced = null;
          if (r < 0.55) {
            forced = 'elem_to_group';
          } else if (r < 0.85) {
            const subPool = el.tier === 'common'
              ? ['prop_to_elem', 'elem_to_prop', 'prop_to_elem', 'num_to_elem', 'elem_to_num', 'elem_to_mass', 'mass_to_elem']
              : ['prop_to_elem', 'elem_to_prop'];
            forced = subPool[Math.floor(Math.random() * subPool.length)];
          } else {
            forced = Math.random() < 0.5 ? 'zh_to_en' : 'en_to_zh';
          }
          sharedMasterQuestions.push(createQuestionForElement(el, fullPool, forced, 'hard'));
        }
      }
    }

    const leftDeck = shuffleArray(sharedMasterQuestions).map(cloneQuestionWithShuffledOptions);
    let rightDeck = shuffleArray(sharedMasterQuestions).map(cloneQuestionWithShuffledOptions);

    if (rightDeck.length > 1 && rightDeck[0].uid === leftDeck[0].uid) {
      const first = rightDeck.shift();
      rightDeck.push(first);
    }

    return {
      difficulty: mode,
      sharedPoolSize: sharedMasterQuestions.length,
      leftDeck: leftDeck,
      rightDeck: rightDeck
    };
  }

  /**
   * 內建自動化品質檢測（完整驗證簡單版、中階版、困難版所有約束）
   */
  function runSelfTest() {
    const errors = [];
    ['easy', 'medium', 'hard'].forEach(function (mode) {
      const decks = buildMatchDecks(mode, 150);
      decks.leftDeck.forEach(function (q) {
        if (mode === 'easy' && EASY_TYPES.indexOf(q.qType) === -1) {
          errors.push('簡單版違規題型：' + q.qType);
        }
        if (mode === 'easy' && q.tier !== 'common') {
          errors.push('簡單版出現非常見元素：' + q.elementSymbol);
        }
        if (mode === 'medium' && (HARD_ELEM_GROUP_TYPES.indexOf(q.qType) !== -1 || HARD_GROUP_SHARED_TYPES.indexOf(q.qType) !== -1)) {
          errors.push('中階版出現困難版族題型：' + q.qType);
        }
        if (q.tier === 'uncommon' && COMMON_ONLY_TYPES.indexOf(q.qType) !== -1) {
          errors.push('進階元素違規考原子序或原子量：' + q.elementSymbol + ' ' + q.qType);
        }
        if (q.options.length !== 4) {
          errors.push('選項數量不為 4：' + q.uid);
        }
        const correctCount = q.options.filter(function (o) { return o.isCorrect; }).length;
        if (correctCount !== 1) {
          errors.push('正解數量不為 1：' + q.uid);
        }
        const labels = q.options.map(function (o) { return o.label + '|' + o.subLabel; });
        if (new Set(labels).size !== 4) {
          errors.push('選項重複：' + q.uid);
        }
      });
    });

    return {
      passed: errors.length === 0,
      commonCount: ELEMENTS_DB.filter(function (e) { return e.tier === 'common'; }).length,
      uncommonCount: ELEMENTS_DB.filter(function (e) { return e.tier === 'uncommon'; }).length,
      groupCount: GROUP_PROPERTIES_DB.length,
      errors: errors
    };
  }

  global.PeriodicData = {
    ELEMENTS_DB: ELEMENTS_DB,
    GROUP_PROPERTIES_DB: GROUP_PROPERTIES_DB,
    DIFFICULTY_META: DIFFICULTY_META,
    EASY_TYPES: EASY_TYPES,
    COMMON_ONLY_TYPES: COMMON_ONLY_TYPES,
    createQuestionForElement: createQuestionForElement,
    createGroupSharedPropertyQuestion: createGroupSharedPropertyQuestion,
    cloneQuestionWithShuffledOptions: cloneQuestionWithShuffledOptions,
    buildMatchDecks: buildMatchDecks,
    runSelfTest: runSelfTest
  };
})(window);
