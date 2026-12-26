export const EQUIPMENT_ITEMS = {
 coin:{name:'一枚硬币',flavor:'不知道是谁掉在地上的。',text:'下轮获得1资金。消耗品。',kind:'cash',amount:1,price:2,rarity:'common'},
 note:{name:'一张便利贴',flavor:'刚刚谁说这事已经记下来了？',text:'选择人物的一个成长盟约，层数+1。消耗品。',kind:'layers',amount:1,price:1,rarity:'common'},
 directory:{name:'党团通讯录',flavor:'有些号码已经停机。',kind:'gear',price:2,rarity:'uncommon',rates:{negotiate:[.15,.25]}},
 directory_legacy:{name:'党团通讯录（旧版）',flavor:'拨三个分机，终于找到了对的人。',text:'选择关联盟约 +3 层，已激活时 +5 层。',kind:'layers',amount:3,active:5,price:5,rarity:'uncommon',retired:true},
 minutes:{name:'一份会议纪要',flavor:'秘书处这次居然赶在散会前发了。',text:'选择人物的一个工作组盟约，层数+5。消耗品。',kind:'layers',amount:5,category:'working_group',price:7,rarity:'rare'},
 badge:{name:'联邦党代会代表证',flavor:'绳子还是上一届的。',text:'选择关联组织盟约 +5 层，已激活时 +8 层。',kind:'layers',amount:5,active:8,route:'organizational_majority',price:8,rarity:'rare'},
 archive:{name:'州党部档案柜',flavor:'第二格抽屉只有从左边才能打开。',text:'选择人物的一个州盟约，层数+8。消耗品。',kind:'layers',amount:8,category:'state',price:10,rarity:'special'},
 legal:{name:'法律意见书',flavor:'结论见第八十七页。',kind:'gear',price:2,rarity:'uncommon',rates:{scrutinize:[.20,.35]}},
 coffee:{name:'咖啡机',flavor:'仍然是本机构最可靠的设备。',kind:'gear',price:2,rarity:'common',rates:{coordinate:[.15,.25]}},
 budget_amendment:{name:'预算修正案',flavor:'财政部表示反对。',kind:'gear',price:2,rarity:'uncommon',rates:{amend:[.20,.35]}},
 work_phone:{name:'第二部工作手机',flavor:'第一部还在响。',kind:'gear',price:3,rarity:'uncommon',rates:{negotiate:[.20,.35],coordinate:[-.10,-.10]}},
 unread_files:{name:'一叠未读文件',flavor:'请于今日下班前阅毕。',kind:'gear',price:2,rarity:'uncommon',rates:{scrutinize:[.30,.50],negotiate:[-.10,-.10]}},
 flag_pin:{name:'国旗胸针',flavor:'联邦财产，似乎。',kind:'gear',price:2,rarity:'common',rates:{negotiate:[.05,.10],coordinate:[.05,.10],amend:[.05,.10],scrutinize:[.05,.10]}},
 briefcase:{name:'一只公文包',flavor:'内容物不予公开。不过他们可能希望你拍翻包短视频。',kind:'gear',price:2,rarity:'common',rates:{amend:[.15,.25],scrutinize:[.10,.15]}},
 speech:{name:'修改过的讲稿',flavor:'最后一页还是昨天打印的。',text:'常驻 · 协调 +0.20。Merz 装备且「组织多数」激活时，协调再 +0.55。',kind:'gear',action:'coordinate',amount:.20,exclusive:'Merz',bonus:.55,route:'organizational_majority',price:9,rarity:'special'}
};

Object.assign(EQUIPMENT_ITEMS,{
  "reference_book": {
    "name": "政策参考册",
    "flavor": "",
    "kind": "gear",
    "price": 3,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Policy Handbook"
      },
      "de": {
        "name": "Politikhandbuch"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ],
      "scrutinize": [
        0.1,
        0.2
      ]
    }
  },
  "headset": {
    "name": "会务耳机",
    "flavor": "",
    "kind": "gear",
    "price": 3,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Conference Headset"
      },
      "de": {
        "name": "Konferenz-Headset"
      }
    },
    "rates": {
      "negotiate": [
        0.1,
        0.2
      ],
      "coordinate": [
        0.1,
        0.2
      ]
    }
  },
  "annotated_draft": {
    "name": "批注稿",
    "flavor": "",
    "kind": "gear",
    "price": 3,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Annotated Draft"
      },
      "de": {
        "name": "Kommentierter Entwurf"
      }
    },
    "rates": {
      "amend": [
        0.25,
        0.4
      ],
      "coordinate": [
        -0.05,
        -0.05
      ]
    }
  },
  "emergency_fund": {
    "name": "应急拨款",
    "flavor": "",
    "kind": "cash",
    "price": 4,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Emergency Appropriation"
      },
      "de": {
        "name": "Notfallmittel"
      }
    },
    "amount": 3,
    "text": "下轮获得3资金。消耗品。"
  },
  "research_notes": {
    "name": "调研笔记",
    "flavor": "",
    "kind": "layers",
    "price": 5,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Research Notes"
      },
      "de": {
        "name": "Recherche-Notizen"
      }
    },
    "amount": 6,
    "text": "选择人物的一个成长盟约，层数+6。消耗品。"
  },
  "state_minutes": {
    "name": "州组会议记录",
    "flavor": "",
    "kind": "layers",
    "price": 8,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "State Delegation Minutes"
      },
      "de": {
        "name": "Protokoll der Landesgruppe"
      }
    },
    "amount": 10,
    "category": "state",
    "text": "选择人物的一个州盟约，层数+10。消耗品。"
  },
  "finance_sheet": {
    "name": "财政测算表",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Fiscal Worksheet"
      },
      "de": {
        "name": "Finanzberechnung"
      }
    },
    "rates": {
      "coordinate": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "economy",
      "action": "coordinate",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Klingbeil",
    "exclusiveRates": {
      "coordinate": [
        0.1,
        0.15
      ]
    }
  },
  "diplomatic_cable": {
    "name": "外交电报",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Diplomatic Cable"
      },
      "de": {
        "name": "Diplomatisches Telegramm"
      }
    },
    "rates": {
      "negotiate": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "foreign",
      "action": "negotiate",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Wadephul",
    "exclusiveRates": {
      "negotiate": [
        0.1,
        0.15
      ]
    }
  },
  "procurement_list": {
    "name": "采购清单",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Procurement List"
      },
      "de": {
        "name": "Beschaffungsliste"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "security",
      "action": "amend",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Pistorius",
    "exclusiveRates": {
      "amend": [
        0.1,
        0.15
      ]
    }
  },
  "care_report": {
    "name": "护理需求报告",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Care Needs Report"
      },
      "de": {
        "name": "Pflegebedarfsbericht"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "health",
      "action": "amend",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Linnemann",
    "exclusiveRates": {
      "amend": [
        0.1,
        0.15
      ]
    }
  },
  "research_brief": {
    "name": "科研项目摘要",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Research Brief"
      },
      "de": {
        "name": "Forschungsübersicht"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "research",
      "action": "amend",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Baer",
    "exclusiveRates": {
      "amend": [
        0.1,
        0.15
      ]
    }
  },
  "municipal_plan": {
    "name": "市政建设图册",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Municipal Plans"
      },
      "de": {
        "name": "Kommunale Baupläne"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "housing",
      "action": "amend",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "mdb_Verena_Ute_Hubertz",
    "exclusiveRates": {
      "amend": [
        0.1,
        0.15
      ]
    }
  },
  "climate_ledger": {
    "name": "排放核算表",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Emissions Ledger"
      },
      "de": {
        "name": "Emissionsbilanz"
      }
    },
    "rates": {
      "amend": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "climate",
      "action": "amend",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "mdb_Carsten_Schneider",
    "exclusiveRates": {
      "amend": [
        0.1,
        0.15
      ]
    }
  },
  "hearing_transcript": {
    "name": "听证逐字稿",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Hearing Transcript"
      },
      "de": {
        "name": "Anhörungsprotokoll"
      }
    },
    "rates": {
      "scrutinize": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "economy",
      "action": "scrutinize",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Droege",
    "exclusiveRates": {
      "scrutinize": [
        0.1,
        0.15
      ]
    }
  },
  "caucus_schedule": {
    "name": "党团议程表",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Caucus Schedule"
      },
      "de": {
        "name": "Fraktionszeitplan"
      }
    },
    "rates": {
      "coordinate": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "justice",
      "action": "coordinate",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Frei",
    "exclusiveRates": {
      "coordinate": [
        0.1,
        0.15
      ]
    }
  },
  "social_petition": {
    "name": "民生请愿书",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Social Petition"
      },
      "de": {
        "name": "Sozialpetition"
      }
    },
    "rates": {
      "scrutinize": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "social",
      "action": "scrutinize",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Reichinnek",
    "exclusiveRates": {
      "scrutinize": [
        0.1,
        0.15
      ]
    }
  },
  "regional_orders": {
    "name": "地方订单册",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Regional Order Book"
      },
      "de": {
        "name": "Regionales Auftragsbuch"
      }
    },
    "rates": {
      "negotiate": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "economy",
      "action": "negotiate",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "Chrupalla",
    "exclusiveRates": {
      "negotiate": [
        0.1,
        0.15
      ]
    }
  },
  "development_dossier": {
    "name": "合作项目档案",
    "flavor": "",
    "kind": "gear",
    "price": 6,
    "rarity": "rare",
    "locales": {
      "en": {
        "name": "Development Dossier"
      },
      "de": {
        "name": "Kooperationsakte"
      }
    },
    "rates": {
      "negotiate": [
        0.1,
        0.2
      ]
    },
    "specialty": {
      "domain": "foreign",
      "action": "negotiate",
      "rates": [
        0.15,
        0.25
      ]
    },
    "exclusive": "mdb_Reem_Alabali_Radovan",
    "exclusiveRates": {
      "negotiate": [
        0.1,
        0.15
      ]
    }
  }
});
