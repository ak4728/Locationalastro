// Text for the four line-type pages and the two comparison pages under /lines/.
// Plain text; a link is written [label](/path).
module.exports = {
    types: {
        AC: {
            slug: 'rising', name: 'Rising', axis: 'Ascendant',
            title: 'Rising Line (AC) in Astrocartography: Meaning by Planet',
            description: 'What a rising or Ascendant line means on an astrocartography map, how it is drawn, and a one-line reading of the rising line for each of thirteen bodies.',
            lede: 'A rising line marks every place where a planet was coming up over the eastern horizon at the moment you were born. It is the most personal of the four lines: it describes what changes in you.',
            what: 'In a birth chart the Ascendant is the point of the zodiac on the eastern horizon, and it describes how a person meets the world: temperament, manner, body, first impressions. A planet on the Ascendant colours all of that. On a map, the rising line collects every location where that would have been true for you. Astrologers read it as the place where the planet works through you directly, in your energy and outlook, before it shows anywhere else.',
            drawn: 'A planet is on the horizon where its altitude is zero. For each latitude there is one longitude where it is rising and another where it is setting, so the line curves across the map, leaning one way in the northern hemisphere and the other way in the southern. Near the poles a planet may never rise or never set at all, and the curve closes there, meeting the straight overhead and underfoot lines.',
            use: 'Read the rising line when the question is about yourself: confidence, health, mood, a fresh start, how you want to be seen on arrival. It tends to be felt quickly, often within days, because it does not depend on meeting anyone or building anything. That also makes it the easiest line to test on a short trip.',
            caution: 'Because it acts on you directly, a difficult planet is hardest to keep at a distance here. Saturn rising is not a problem in your job or your home; it is a seriousness you carry around. Give demanding planets on this line a visit before a lease.'
        },
        DC: {
            slug: 'setting', name: 'Setting', axis: 'Descendant',
            title: 'Setting Line (DC) in Astrocartography: Meaning by Planet',
            description: 'What a setting or Descendant line means on an astrocartography map, why it is read for relationships, and the setting-line reading for each of thirteen bodies.',
            lede: 'A setting line marks every place where a planet was going down on the western horizon when you were born. It is the line of other people: partners, clients, close friends and open rivals.',
            what: 'The Descendant is the point opposite the Ascendant, on the western horizon. Where the Ascendant describes you, the Descendant describes whoever stands across from you: the people you commit to, work with or compete against. A planet there is met through others. On a map, its setting line shows where the people you encounter tend to carry that planet’s character, and where relationships take on its themes.',
            drawn: 'The setting line is the other half of the horizon curve. At each latitude the rising and setting points sit the same distance either side of the planet’s straight overhead line, so the two curves mirror each other around it. Together they form a closed loop around the part of the Earth that had the planet above the horizon.',
            use: 'Read the setting line for anything that depends on one other person or a few: love, business partnership, clients, collaborators, an agent, a mentor. This is why the Venus setting line is the traditional first look for romance and the Jupiter setting line for patrons and backers.',
            caution: 'The line describes who shows up, not whether they are good for you. A Neptune setting line produces enchanting people and no extra judgement. It also takes time: you have to meet someone, so a three-day visit says little.'
        },
        MC: {
            slug: 'overhead', name: 'Overhead', axis: 'Midheaven',
            title: 'Overhead Line (MC) in Astrocartography: Meaning by Planet',
            description: 'What an overhead, Midheaven or MC line means on an astrocartography map, why it is read for career, and the overhead reading for each of thirteen bodies.',
            lede: 'An overhead line marks every place where a planet stood at its highest point in the sky when you were born. It is the line of public life: career, reputation and what you are known for.',
            what: 'The Midheaven, or MC, is the top of the chart, the point where the Sun stands at local noon. It describes standing in the world: work, status, ambition, the role others see you in. A planet there is on display. Its overhead line shows where that planet shapes your working life and your name, which is why most questions about moving for a career start with this line.',
            drawn: 'A planet is at its highest when it crosses the meridian, the north-south line passing over the observer. That happens at the same instant for everyone on one line of longitude, so the overhead line is perfectly straight and runs from pole to pole. It is the simplest line on the map to calculate and the most sensitive to birth time: four minutes of error moves it one degree.',
            use: 'Read the overhead line for work, visibility and direction. Jupiter overhead is the traditional success line; the Sun brings recognition, Saturn slow authority, Mercury a reputation built on words, Venus popularity. Match the planet to the kind of career you actually want, not to its reputation.',
            caution: 'An overhead line makes your working life louder, not easier. It can crowd out everything else, and it says little about whether you will like living there. Check what is underfoot in the same city before deciding.'
        },
        IC: {
            slug: 'underfoot', name: 'Underfoot', axis: 'Imum Coeli',
            title: 'Underfoot Line (IC) in Astrocartography: Meaning by Planet',
            description: 'What an underfoot, Imum Coeli or IC line means on an astrocartography map, why it is read for home and family, and the reading for each of thirteen bodies.',
            lede: 'An underfoot line marks every place where a planet was at its lowest point, on the far side of the Earth beneath you, when you were born. It is the line of private life: home, family, roots and rest.',
            what: 'The Imum Coeli, or IC, is the bottom of the chart, opposite the Midheaven. It describes foundations: the home you make, the family you come from, where you go to recover. A planet there works out of sight. Its underfoot line shows where that planet shapes your domestic life, which makes it the line to read when the question is where to live, as opposed to where to work.',
            drawn: 'The underfoot line is the meridian exactly opposite the overhead one, 180 degrees of longitude away. Like the overhead line it is straight and runs from pole to pole. Every planet therefore draws two straight lines on opposite sides of the globe and one curved loop between them.',
            use: 'Read the underfoot line for settling, family, property and retirement. The Moon underfoot is the classic “feels like home” placement; Venus gives comfort, Jupiter a sense of plenty, Saturn stability at the price of duty. It is the least glamorous line and often the one that matters most for daily life.',
            caution: 'Its effects are slow and domestic, so they are easy to miss on a short visit and easy to underrate when choosing. A place with a strong underfoot line and nothing overhead may feel wonderful and do little for a career, which is a fair trade only if you chose it knowingly.'
        }
    },
    compare: {
        'mc-vs-ic': {
            title: 'MC vs IC Lines in Astrocartography: Overhead and Underfoot',
            h1: 'MC line vs IC line',
            description: 'The difference between MC (overhead) and IC (underfoot) lines in astrocartography: public life against private life, and how to choose between them.',
            lede: 'The same planet draws one straight line where it was overhead and another, on the opposite side of the world, where it was underfoot. They describe opposite halves of a life.',
            a: 'MC', b: 'IC',
            rows: [
                ['Part of life', 'Career, reputation, direction', 'Home, family, roots, rest'],
                ['Where it shows', 'In public, at work', 'In private, at home'],
                ['How fast', 'Months: you have to do something visible', 'Slow: it builds as you settle'],
                ['Best question', 'Where should I work?', 'Where should I live?'],
                ['Typical mistake', 'Assuming success there means liking it there', 'Underrating it because it is not glamorous']
            ],
            body: [
                'The two lines are always exactly half a world apart, 180 degrees of longitude, so you can never have the same planet on both in one place. Choosing a Jupiter overhead city means leaving Jupiter underfoot on the other side of the planet. That is the real decision the map puts to you: which half of life do you want this planet to enlarge?',
                'A useful habit is to read them as a pair of questions. For any city, look at which planets are overhead to see what it would do for your working life, then at which are underfoot to see what coming home would feel like. A city can be strong on one and silent on the other. Different planets can also sit on each: Saturn overhead with Venus underfoot describes hard, serious work and a soft place to land afterwards.',
                'If you can only optimise one, use your stage of life as the tiebreak. People building a career tend to get more from overhead lines; people raising a family, recovering, or retiring tend to get more from underfoot ones. The traditional preference for overhead lines says more about what gets asked than about what matters.'
            ]
        },
        'rising-vs-setting': {
            title: 'Rising vs Setting Lines in Astrocartography: AC vs DC',
            h1: 'Rising line vs setting line',
            description: 'The difference between rising (AC) and setting (DC) lines in astrocartography: what changes in you against who you meet, and when to read each.',
            lede: 'A planet’s rising and setting lines are two halves of one curve. One describes what the planet does to you; the other describes the people it sends.',
            a: 'AC', b: 'DC',
            rows: [
                ['Part of life', 'Identity, energy, first impressions', 'Partners, clients, rivals, close friends'],
                ['Where it shows', 'In you', 'In the people you meet'],
                ['How fast', 'Days: easy to feel on a short trip', 'Weeks or more: you have to meet someone'],
                ['Best question', 'Where would I feel most like myself?', 'Where would I meet the right people?'],
                ['Typical mistake', 'Living on a hard planet’s line by accident', 'Expecting the line to choose well for you']
            ],
            body: [
                'The simplest way to tell them apart is to ask who has the planet. On a Mars rising line you are the one with more drive and a shorter temper. On a Mars setting line you are much the same as ever, and the people around you are forceful, competitive and direct. Both are Mars; they are very different places to spend a year.',
                'This matters most for relationship questions. People often look for a Venus line of any kind when they are hoping to meet someone. Venus rising makes you more attractive and more at ease, which helps. Venus setting is the one astrologers traditionally read for partnership itself, because the setting point of a chart is the point of the other person.',
                'The two lines sit on either side of the planet’s straight overhead line and mirror each other around it. Near the equator they are about half the globe apart; toward the poles they draw together and eventually meet. So at high latitudes a single region can sit near both, and both readings apply.'
            ]
        }
    }
};
