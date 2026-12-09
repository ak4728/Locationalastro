/* LocationalAstro — strings (English / Turkish) and language switching. */
(function (root) {
    'use strict';

    var STR = {
        en: {
            'nav.create': 'Create map', 'nav.learn': 'Learn', 'nav.blog': 'Blog', 'nav.about': 'About', 'nav.privacy': 'Privacy', 'nav.lines': 'Line meanings', 'nav.guide': 'Where to live',
            'footer.tag': 'A free locational astrology map, built as a hobby project.',
            'footer.fine': 'Astrology is a reflective tradition, not a science. Use your map as a prompt for thinking about places, alongside the practical things: work, people, climate and cost. Planet positions use the Astronomy Engine library; Chiron is integrated from NASA JPL Horizons data.',

            /* home */
            'home.eyebrow': 'Free astrocartography calculator',
            'home.h1': 'Find the places that <em>fit your chart</em>',
            'home.lede': 'Enter when and where you were born. We draw the lines where each planet was rising, setting, overhead or underfoot at that moment, then walk you through them as a story.',
            'home.p1': 'Real planetary positions, not approximations',
            'home.p2': 'Historical time zones and daylight saving handled for you',
            'home.p3': 'A guided story map of your strongest places',
            'home.p4': 'Fifty-two lines: thirteen bodies, four lines each',
            'home.p5': 'Free, with no account',
            'home.read.more': 'Go deeper: <a href="/lines/">what every line means</a>, planet by planet, and <a href="/where-should-i-live/">how to choose a place by goal</a>.',
            'home.shot.cap': 'The Venus chapter of the sample chart. Its setting line passes 20 km from Hong Kong and its rising line 40 km from Bogotá.',
            'form.title': 'Your birth details',
            'form.sub': 'Nothing is stored on our servers. The map is computed in your browser.',
            'form.date': 'Birth date', 'form.time': 'Birth time (local clock time)',
            'form.place': 'Birthplace', 'form.place.ph': 'Start typing a city…',
            'form.submit': 'Draw my map', 'form.sample': 'Try a sample chart', 'form.clear': 'Clear',
            'form.tz.none': 'Pick a birthplace to detect the time zone.',
            'form.tz.is': 'Time zone: <strong>{zone}</strong> · {offset} on that date',
            'form.tz.manual': 'Using a manual offset of <strong>{offset}</strong>',
            'form.tz.approx': 'Time zone unknown for this spot; using local mean time ({offset}).',
            'form.adv': 'Time zone looks wrong?',
            'form.adv.label': 'UTC offset in hours (for example 3 or -5.5). Leave empty for automatic.',
            'form.err.date': 'Please enter your birth date and time.',
            'form.err.place': 'Please choose a birthplace from the list.',
            'form.err.year': 'Dates between 1900 and 2060 are supported.',
            'geo.searching': 'Searching…', 'geo.none': 'No places found.', 'geo.fail': 'Place search is unavailable right now. Please try again.',
            'home.read.eyebrow': 'Reading the map',
            'home.read.h2': 'Four kinds of line, four parts of life',
            'home.read.lede': 'Every planet draws four lines across the world. Which line you are near matters as much as which planet it is.',
            'angle.AC.t': 'Rising', 'angle.AC.d': 'Where the planet was coming up over the eastern horizon. Colours how you show up: identity, energy, first impressions.',
            'angle.DC.t': 'Setting', 'angle.DC.d': 'Where it was going down in the west. Colours who you meet: partners, clients, rivals, close friends.',
            'angle.MC.t': 'Overhead', 'angle.MC.d': 'Where it stood highest in the sky. Colours what you are known for: career, reputation, direction.',
            'angle.IC.t': 'Underfoot', 'angle.IC.d': 'Where it was lowest, beneath your feet. Colours your private life: home, family, roots, rest.',
            'home.story.eyebrow': 'Story maps',
            'home.story.h2': 'Not just lines. A guided tour.',
            'home.story.lede': 'A full map has fifty-two lines: thirteen bodies, four lines each. That is hard to read. Story mode turns it into chapters: where you are seen, where you feel at home, where love finds you, where you build. Each chapter flies the map to the cities your lines actually pass.',
            'home.story.b1': 'Ten chapters, one for each planet from the Sun to Pluto',
            'home.story.b2': 'Real distances from each line to nearby cities',
            'home.story.b3': 'A shortlist of your most emphasised places',
            'home.story.b4': 'Look up any town to see which lines are close',
            'home.mock.t': 'Where love finds you', 'home.mock.d': 'Venus setting line · 84 km from Lisbon',
            'home.calc.eyebrow': 'Under the hood',
            'home.calc.h2': 'Why the lines land where they should',
            'home.calc.1t': 'True positions', 'home.calc.1d': 'Sun through Pluto come from a full ephemeris, referred to the equator of your birth date, so lines do not drift for older birth years.',
            'home.calc.2t': 'The right clock', 'home.calc.2d': 'One hour of clock error moves every line by 15° of longitude. We look up the time zone and daylight saving rules in force on your birth date.',
            'home.calc.3t': 'Tested', 'home.calc.3d': 'Every point on every line is checked against an independent horizon calculation. If a line says Venus was rising there, it was.',
            'home.blog.eyebrow': 'From the blog', 'home.blog.h2': 'Twelve signs, twelve ways to think about place', 'home.blog.all': 'All posts',
            'home.faq.h2': 'Common questions',
            'faq.time.q': 'Do I need an exact birth time?', 'faq.time.a': 'Yes. The lines depend on the angle of the sky, and the sky turns one degree every four minutes. A time that is off by an hour moves every line by roughly 1,600 km at the equator. If you only know the hour, treat your map as approximate.',
            'faq.good.q': 'Is a line good or bad?', 'faq.good.a': 'A line is an emphasis, not a verdict. Saturn can mean lonely years or the place you finally build something. The planet tells you the theme; what you do with it is yours.',
            'faq.close.q': 'How close do I need to be to a line?', 'faq.close.a': 'Astrologers usually treat a line as strong within about 300 km and noticeable out to about 700 km. It is a gradient, not a border.',
            'faq.travel.q': 'Does it work for short trips?', 'faq.travel.a': 'Many people use their map for travel planning and say a week is enough to notice a theme. Think of a trip as a sample, not a commitment.',
            'faq.sci.q': 'Is this scientific?', 'faq.sci.a': 'The astronomy is real: these are the true places where each planet was on the horizon or meridian when you were born. What that means for your life is astrology, a symbolic tradition without scientific support. Use it as a reflective lens, not as evidence.',
            'faq.priv.q': 'What happens to my birth data?', 'faq.priv.a': 'It stays in your browser and in the link you choose to share. The place search sends the text you type to the Open-Meteo geocoding service so it can suggest places. Your birth date and time are never sent to our servers.',
            'cta.h2': 'Ready to see your map?', 'cta.lede': 'It takes about twenty seconds and one birth certificate.',

            /* learn */
            'learn.eyebrow': 'Learn', 'learn.h1': 'Locational astrology, explained plainly',
            'learn.lede': 'Your birth chart is a snapshot of the sky from one spot on Earth. Locational astrology asks a simple follow-up: what did that same moment look like from everywhere else?',
            'learn.what.h2': 'What is locational astrology?',
            'learn.what.p0': 'Locational astrology, also called astrocartography, maps where each planet was rising, setting, overhead or underfoot at the moment you were born, and draws those four positions as lines across a world map. Astrologers say that time spent near a line brings that planet’s themes forward. That is a symbolic claim, not a scientifically supported one.',
            'learn.what.p1': 'At the instant you were born, each planet was rising somewhere, setting somewhere else, directly overhead along one meridian and directly underfoot along the opposite one. Join up those places and you get four lines per planet wrapping the globe. That drawing is an astrocartography map, a technique popularised by the American astrologer Jim Lewis in the 1970s.',
            'learn.what.p2': 'The astrological claim is that a planet’s themes come forward when you spend time near one of its lines. It does not replace your natal chart; it shows where parts of it get louder.',
            'learn.lines.h2': 'What do the rising, setting, overhead and underfoot lines mean?',
            'learn.lines.note': 'The overhead and underfoot lines run straight north to south. The rising and setting lines curve, because the horizon tilts with latitude, and they meet the straight lines near the poles.',
            'learn.use.h2': 'How to use your map',
            'learn.s1.t': 'Start with one question', 'learn.s1.d': 'Career, love, home, rest, a fresh start. One at a time. A map answers a narrow question far better than a broad one.',
            'learn.s2.t': 'Pick the planet that matches', 'learn.s2.d': 'Use the themes below. For work, look at the Sun, Jupiter and Saturn. For relationships, Venus and the Moon.',
            'learn.s3.t': 'Pick the line that matches', 'learn.s3.d': 'Overhead for public life, underfoot for home, rising for yourself, setting for other people.',
            'learn.s4.t': 'Find the cities nearby', 'learn.s4.d': 'Story mode lists the cities each line passes, with distances. The Places tab checks any town you type.',
            'learn.s5.t': 'Test it before you trust it', 'learn.s5.d': 'Visit first. Notice what actually happens. Then weigh it with the ordinary facts: work, people, climate, cost.',
            'learn.planets.h2': 'Planet themes',
            'theme.Sun': 'confidence, purpose, visibility, vitality',
            'theme.Moon': 'belonging, comfort, family, emotional safety',
            'theme.Mercury': 'learning, writing, trade, conversation',
            'theme.Venus': 'love, beauty, pleasure, ease with people',
            'theme.Mars': 'drive, courage, competition, friction',
            'theme.Jupiter': 'growth, opportunity, generosity, luck',
            'theme.Saturn': 'discipline, responsibility, slow building',
            'theme.Uranus': 'freedom, reinvention, surprise',
            'theme.Neptune': 'imagination, spirituality, longing, fog',
            'theme.Pluto': 'intensity, power, deep change',
            'theme.North Node': 'direction, growth edge, what is unfamiliar',
            'theme.Chiron': 'old wounds, healing, teaching',
            'theme.Lilith': 'independence, refusal, what is untamed',
            'learn.method.h2': 'How does LocationalAstro calculate the lines?',
            'learn.method.p1': 'Lines are drawn “in mundo”: where the body itself was on the horizon or meridian, the standard astrocartography method. Positions are geocentric and referred to the true equator of your birth date. The Moon’s node and Lilith are the mean points.',
            'learn.method.p2': 'Your clock time is converted to universal time using the historical time zone rules for your birthplace, including daylight saving. If you know your records differ (wartime double summer time, for instance), you can set the offset by hand.',
            'learn.method.src': 'Sources: <a href="https://github.com/cosinekitty/astronomy" rel="noopener">Astronomy Engine</a> for the positions of the Sun, Moon and planets; <a href="https://ssd.jpl.nasa.gov/horizons/" rel="noopener">NASA JPL Horizons</a> for Chiron’s orbit; the <a href="https://www.iana.org/time-zones" rel="noopener">IANA time zone database</a> for historical clock rules. Background reading: <a href="https://en.wikipedia.org/wiki/Astrocartography" rel="noopener">Astrocartography on Wikipedia</a>.',
            'learn.all.h2': 'What does each planet’s line mean?',
            'learn.all.lede': 'The map draws thirteen bodies: the Sun, the Moon, the eight planets from Mercury to Pluto, the Moon’s North Node, Chiron and Lilith. Each has four lines, which makes fifty-two. These are the short readings the map shows when you tap a line.',
            'learn.all.cta': 'See these lines on my own map',
            'learn.all.more': 'Full guide',
            'learn.faq.h2': 'Frequently asked questions',
            'faq.reloc.q': 'Is astrocartography the same as a relocation chart?', 'faq.reloc.a': 'No. A relocation chart redraws your whole birth chart for one new place, with new houses and angles. An astrocartography map shows one thing for every place at once: where each planet was on an angle. Many people use the map to shortlist places and a relocation chart to study one of them.',
            'faq.acc.q': 'How accurate are the lines?', 'faq.acc.a': 'The astronomy is precise: planet positions are good to about one arcminute, which is a couple of kilometres on the ground. Your birth time matters far more. Four minutes of clock error moves every line by one degree of longitude, about 110 km at the equator.',
            'faq.best.q': 'Which line is best for love, career or home?', 'faq.best.a': 'There is no single best line, but tradition gives starting points: Venus and the Moon for relationships, the Sun, Jupiter and Saturn for work, the Moon for home. Then match the line type to the part of life: setting for partners, overhead for career, underfoot for home.',
            'faq.none.q': 'What if no line passes near where I live?', 'faq.none.a': 'Then no single planet is emphasised there. Astrologers read that as neutral ground, not as a bad sign. Use the Places tab on your map to check any town.',

            /* map page */
            'map.none.h': 'No birth details yet', 'map.none.p': 'Create a map from the home page and it will appear here.', 'map.none.btn': 'Create my map',
            'map.tab.story': 'Story', 'map.tab.lines': 'Lines', 'map.tab.places': 'Places',
            'map.share': 'Share', 'map.save': 'Save image', 'map.new': 'New map',
            'map.copied': 'Link copied to clipboard', 'map.saved': 'Image saved', 'map.savefail': 'Could not save the image. Try a screenshot instead.',
            'map.sun': 'Sun', 'map.moon': 'Moon', 'map.rising': 'Rising',
            'map.showall': 'Show all', 'map.hideall': 'Hide all',
            'map.lines.note': 'Tap a planet to show or hide its lines. Tap any line on the map for its meaning.',
            'map.birth': 'Birthplace',
            'map.places.h': 'Check any place', 'map.places.p': 'Type a town or city to see which of your lines run nearby.',
            'map.places.ph': 'Search a place…',
            'map.places.none': 'No lines within {km} km. This is quiet ground on your map: no single planet dominates here.',
            'map.places.within': 'Lines within {km} km',
            'map.km': '{n} km', 'map.on': 'on the line',
            'map.tz': 'Time used: {offset}',
            'story.prev': 'Back', 'story.next': 'Next', 'story.start': 'Begin the story', 'story.restart': 'Start again',
            'story.of': 'Chapter {a} of {b}',
            'story.intro.k': 'Your story map',
            'story.intro.h': 'Born in {place}',
            'story.intro.p1': 'Sun in {sun}, Moon in {moon}, {rising} rising. That is the chart; this is where it lands on Earth.',
            'story.intro.p2': 'Each chapter takes one planet and flies you to the cities nearest its four lines. Distances are measured from the line to the city centre. Closer means stronger.',
            'story.intro.birth': 'Lines running close to your birthplace:',
            'story.intro.nobirth': 'No line passes within 700 km of your birthplace. Astrologers read that as a neutral start: your strongest places are ones you travel to.',
            'story.nohits': 'This planet’s lines miss the cities on our list by more than 700 km. They cross open ocean or sparsely settled country. Use the Places tab to check a specific town.',
            'story.end.k': 'The shortlist', 'story.end.h': 'Your most emphasised places',
            'story.end.p': 'These cities sit closest to several of your lines at once. Emphasis is not the same as ease: read which planets are involved before you book a flight.',
            'story.end.none': 'None of the listed cities sits near several lines at once. Your map is spread out rather than concentrated.',
            'story.Sun.k': 'Chapter: the Sun', 'story.Sun.h': 'Where you are seen',
            'story.Sun.p': 'Sun lines are about visibility and vitality. Near them people tend to notice you, expect things of you, and remember your name. Good for stepping forward; tiring if you wanted to disappear.',
            'story.Moon.k': 'Chapter: the Moon', 'story.Moon.h': 'Where you feel at home',
            'story.Moon.p': 'Moon lines are about belonging. Places near them tend to feel familiar quickly, sometimes before you can say why. Feelings run closer to the surface here, the comfortable ones and the others.',
            'story.Mercury.k': 'Chapter: Mercury', 'story.Mercury.h': 'Where ideas move',
            'story.Mercury.p': 'Mercury lines favour talking, writing, studying and trading. Life near them is busy and connected: more messages, more errands, more interesting strangers.',
            'story.Venus.k': 'Chapter: Venus', 'story.Venus.h': 'Where love finds you',
            'story.Venus.p': 'Venus lines are the ones people ask about first. They are linked with affection, beauty and ease with other people. Life tends to feel softer here, and you tend to be liked.',
            'story.Mars.k': 'Chapter: Mars', 'story.Mars.h': 'Where you get moving',
            'story.Mars.p': 'Mars lines bring heat. Energy, ambition and appetite go up; so do arguments. These are places to train, compete and start things, not places to rest.',
            'story.Jupiter.k': 'Chapter: Jupiter', 'story.Jupiter.h': 'Where doors open',
            'story.Jupiter.p': 'Jupiter lines are the traditional lucky ones: growth, generosity, room to try. Things tend to get bigger here, including opportunities, confidence and occasionally your spending.',
            'story.Saturn.k': 'Chapter: Saturn', 'story.Saturn.h': 'Where you build',
            'story.Saturn.p': 'Saturn lines ask for effort and give structure in return. Life near them can feel heavier and slower, but what you make tends to last. Places for the long project.',
            'story.Uranus.k': 'Chapter: Uranus', 'story.Uranus.h': 'Where you reinvent yourself',
            'story.Uranus.p': 'Uranus lines shake things loose. Expect the unexpected: sudden changes of plan, unusual company, a version of you that people at home would not recognise.',
            'story.Neptune.k': 'Chapter: Neptune', 'story.Neptune.h': 'Where you dream',
            'story.Neptune.p': 'Neptune lines are beautiful and blurry. Imagination, music and spiritual life deepen; paperwork, deadlines and clear judgement tend to dissolve. Wonderful to visit, harder to run a business from.',
            'story.Pluto.k': 'Chapter: Pluto', 'story.Pluto.h': 'Where you change',
            'story.Pluto.p': 'Pluto lines are intense. Things that were buried surface, and you rarely leave the same as you arrived. People go to these places on purpose when they are ready for something to end.',

            /* line meanings */
            'line.Sun.AC': 'You are noticed here. Confidence and vitality rise, and so does the expectation that you lead.',
            'line.Sun.DC': 'Strong, self-assured people come into your life. Partnerships put you in the light, or put you beside someone who is.',
            'line.Sun.MC': 'A place to be known for your work. Recognition comes more easily, along with responsibility.',
            'line.Sun.IC': 'A warm, proud home base. Family and roots become central to who you are.',
            'line.Moon.AC': 'You feel more, and people feel at ease around you. Moods are closer to the surface.',
            'line.Moon.DC': 'Caring, familiar-feeling relationships. You look for emotional safety in other people here.',
            'line.Moon.MC': 'Work that looks after people, and a public that responds to you warmly. Your private life is more visible.',
            'line.Moon.IC': 'The classic “feels like home” line. Deep comfort, strong pull of family and memory.',
            'line.Mercury.AC': 'Quick, curious, talkative. A good place to study, write or reinvent how you present yourself.',
            'line.Mercury.DC': 'You meet people through conversation. Partnerships of the mind; plenty of negotiation.',
            'line.Mercury.MC': 'A reputation built on words, ideas or trade. Good for teaching, media and selling.',
            'line.Mercury.IC': 'A busy household full of books, visitors and talk. Good for studying; less good for quiet.',
            'line.Venus.AC': 'You come across as attractive and easy to like. Style, art and pleasure take up more of life.',
            'line.Venus.DC': 'The line most often linked with meeting a partner. Affection and cooperation arrive through other people.',
            'line.Venus.MC': 'Popularity in your work. Favours art, design, hospitality, diplomacy and anything that depends on charm.',
            'line.Venus.IC': 'A beautiful, peaceful home. Comfort comes easily; ambition may take a holiday.',
            'line.Mars.AC': 'More drive, courage and physical energy. Also more impatience. Good for sport and fresh starts.',
            'line.Mars.DC': 'Passionate, competitive relationships. People push you here, which can sharpen you or wear you down.',
            'line.Mars.MC': 'Ambition in the open. You work hard and compete hard; watch for clashes with authority.',
            'line.Mars.IC': 'A restless home life. Good for renovating and big physical projects; arguments start easily.',
            'line.Jupiter.AC': 'Optimism and room to grow. People read you as generous and lucky, and you tend to act that way.',
            'line.Jupiter.DC': 'Helpful partners, mentors and patrons. Good things arrive through other people.',
            'line.Jupiter.MC': 'The traditional success line. Career opportunities, wider reach and a good name.',
            'line.Jupiter.IC': 'A generous home and a sense of plenty. Good for putting down roots or expanding a family.',
            'line.Saturn.AC': 'You become more serious and self-reliant. It can feel lonely, and it can make you formidable.',
            'line.Saturn.DC': 'Committed, sometimes demanding relationships. Older or more established partners; clear obligations.',
            'line.Saturn.MC': 'Slow, solid career building. Recognition is earned the long way and tends to stay.',
            'line.Saturn.IC': 'Home asks a lot of you: duties, repairs, family responsibility. Stability if you accept the weight.',
            'line.Uranus.AC': 'You feel free to be different. Sudden changes in appearance, plans and direction.',
            'line.Uranus.DC': 'Unusual people and unpredictable relationships. Exciting, rarely settled.',
            'line.Uranus.MC': 'An unconventional career path. Good for technology, invention and working for yourself.',
            'line.Uranus.IC': 'An unsettled home. Frequent moves, unusual living arrangements, a break from family patterns.',
            'line.Neptune.AC': 'Sensitive, imaginative, a little hard to pin down. Inspiring for art and spiritual life; boundaries blur.',
            'line.Neptune.DC': 'Romantic, idealised relationships. See people clearly before you commit.',
            'line.Neptune.MC': 'Work in art, music, film, healing or faith. Public image can be glamorous or simply vague.',
            'line.Neptune.IC': 'A dreamy retreat by the water, real or figurative. Restful; easy to drift.',
            'line.Pluto.AC': 'Intensity. You are taken seriously and you change deeply. Not a casual place for you.',
            'line.Pluto.DC': 'All-or-nothing relationships that transform you. Watch for control, yours and theirs.',
            'line.Pluto.MC': 'Power and influence in your work, and the scrutiny that comes with them.',
            'line.Pluto.IC': 'Family history surfaces. A place to deal with the past and rebuild from the foundations.',
            'line.North Node.AC': 'A place that pulls you toward who you are becoming. Unfamiliar at first, then fitting.',
            'line.North Node.DC': 'Meetings that feel significant. People here tend to point you forward.',
            'line.North Node.MC': 'Work that feels like a calling. Direction becomes clearer.',
            'line.North Node.IC': 'A sense of belonging you did not grow up with. New roots.',
            'line.Chiron.AC': 'Old sensitivities are exposed, and can finally be worked on. Others see you as someone who understands.',
            'line.Chiron.DC': 'Relationships touch sore spots. Healing comes through other people, in both directions.',
            'line.Chiron.MC': 'Work as a helper, healer or teacher, drawing on what was hard for you.',
            'line.Chiron.IC': 'Family wounds come up to be tended. Slow, private mending.',
            'line.Lilith.AC': 'You are less willing to please. Independence, magnetism and a refusal to shrink.',
            'line.Lilith.DC': 'Magnetic, complicated attractions. Power dynamics in relationships are hard to ignore.',
            'line.Lilith.MC': 'A public role that breaks a rule. You are known for not fitting the mould.',
            'line.Lilith.IC': 'What the family did not talk about. A place to reclaim something private.',

            /* names */
            'p.Sun': 'Sun', 'p.Moon': 'Moon', 'p.Mercury': 'Mercury', 'p.Venus': 'Venus', 'p.Mars': 'Mars',
            'p.Jupiter': 'Jupiter', 'p.Saturn': 'Saturn', 'p.Uranus': 'Uranus', 'p.Neptune': 'Neptune', 'p.Pluto': 'Pluto',
            'p.North Node': 'North Node', 'p.Chiron': 'Chiron', 'p.Lilith': 'Lilith',
            'a.AC': 'rising', 'a.DC': 'setting', 'a.MC': 'overhead', 'a.IC': 'underfoot',
            's.Aries': 'Aries', 's.Taurus': 'Taurus', 's.Gemini': 'Gemini', 's.Cancer': 'Cancer', 's.Leo': 'Leo', 's.Virgo': 'Virgo',
            's.Libra': 'Libra', 's.Scorpio': 'Scorpio', 's.Sagittarius': 'Sagittarius', 's.Capricorn': 'Capricorn', 's.Aquarius': 'Aquarius', 's.Pisces': 'Pisces'
        },

        tr: {
            'nav.create': 'Harita oluştur', 'nav.learn': 'Öğren', 'nav.blog': 'Blog', 'nav.about': 'Hakkında', 'nav.privacy': 'Gizlilik', 'nav.lines': 'Çizgi anlamları', 'nav.guide': 'Nerede yaşamalı',
            'footer.tag': 'Hobi olarak geliştirilen ücretsiz bir konumsal astroloji haritası.',
            'footer.fine': 'Astroloji bir bilim değil, düşünmeye yardımcı bir gelenektir. Haritanızı yerler hakkında düşünmek için bir ipucu olarak kullanın; iş, insanlar, iklim ve maliyet gibi somut konuları da hesaba katın. Gezegen konumları Astronomy Engine kütüphanesiyle, Chiron ise NASA JPL Horizons verileriyle hesaplanır.',

            'home.eyebrow': 'Ücretsiz astrokartografi hesaplayıcı',
            'home.h1': '<em>Haritanıza uyan</em> yerleri bulun',
            'home.lede': 'Ne zaman ve nerede doğduğunuzu girin. O anda her gezegenin doğduğu, battığı, tepede ve ayak altında olduğu çizgileri çizelim, sonra bunları size bir hikâye gibi anlatalım.',
            'home.p1': 'Yaklaşık değil, gerçek gezegen konumları',
            'home.p2': 'Tarihsel saat dilimleri ve yaz saati sizin yerinize hesaplanır',
            'home.p3': 'En güçlü yerleriniz için rehberli bir hikâye haritası',
            'home.p4': 'Elli iki çizgi: on üç gök cismi, her biri için dört çizgi',
            'home.p5': 'Ücretsiz, hesap gerektirmez',
            'home.read.more': 'Daha fazlası (İngilizce): <a href="/lines/">her çizginin anlamı</a>, gezegen gezegen, ve <a href="/where-should-i-live/">hedefe göre yer seçme rehberi</a>.',
            'home.shot.cap': 'Örnek haritanın Venüs bölümü. Batan çizgisi Hong Kong’a 20 km, yükselen çizgisi Bogotá’ya 40 km uzaklıktan geçer.',
            'form.title': 'Doğum bilgileriniz',
            'form.sub': 'Sunucularımızda hiçbir şey saklanmaz. Harita tarayıcınızda hesaplanır.',
            'form.date': 'Doğum tarihi', 'form.time': 'Doğum saati (yerel saat)',
            'form.place': 'Doğum yeri', 'form.place.ph': 'Bir şehir yazmaya başlayın…',
            'form.submit': 'Haritamı çiz', 'form.sample': 'Örnek haritayı dene', 'form.clear': 'Temizle',
            'form.tz.none': 'Saat dilimini bulmak için bir doğum yeri seçin.',
            'form.tz.is': 'Saat dilimi: <strong>{zone}</strong> · o tarihte {offset}',
            'form.tz.manual': 'Elle girilen fark kullanılıyor: <strong>{offset}</strong>',
            'form.tz.approx': 'Bu nokta için saat dilimi bulunamadı; yerel ortalama saat kullanılıyor ({offset}).',
            'form.adv': 'Saat dilimi yanlış mı görünüyor?',
            'form.adv.label': 'Saat cinsinden UTC farkı (örneğin 3 veya -5.5). Otomatik için boş bırakın.',
            'form.err.date': 'Lütfen doğum tarihinizi ve saatinizi girin.',
            'form.err.place': 'Lütfen listeden bir doğum yeri seçin.',
            'form.err.year': '1900 ile 2060 arasındaki tarihler desteklenir.',
            'geo.searching': 'Aranıyor…', 'geo.none': 'Yer bulunamadı.', 'geo.fail': 'Yer araması şu anda kullanılamıyor. Lütfen tekrar deneyin.',
            'home.read.eyebrow': 'Haritayı okumak',
            'home.read.h2': 'Dört tür çizgi, hayatın dört alanı',
            'home.read.lede': 'Her gezegen dünyaya dört çizgi çizer. Hangi çizgiye yakın olduğunuz, hangi gezegen olduğu kadar önemlidir.',
            'angle.AC.t': 'Yükselen', 'angle.AC.d': 'Gezegenin doğu ufkundan yükseldiği yer. Kendinizi nasıl ortaya koyduğunuzu etkiler: kimlik, enerji, ilk izlenim.',
            'angle.DC.t': 'Batan', 'angle.DC.d': 'Gezegenin batıda battığı yer. Kimlerle karşılaştığınızı etkiler: partnerler, müşteriler, rakipler, yakın dostlar.',
            'angle.MC.t': 'Tepede', 'angle.MC.d': 'Gezegenin gökyüzünde en yüksekte olduğu yer. Neyle tanındığınızı etkiler: kariyer, itibar, yön.',
            'angle.IC.t': 'Ayak altında', 'angle.IC.d': 'Gezegenin en altta, ayaklarınızın altında olduğu yer. Özel hayatınızı etkiler: ev, aile, kökler, dinlenme.',
            'home.story.eyebrow': 'Hikâye haritaları',
            'home.story.h2': 'Sadece çizgiler değil. Rehberli bir tur.',
            'home.story.lede': 'Tam bir haritada elli iki çizgi vardır: on üç gök cismi, her biri için dört çizgi. Bunu okumak zordur. Hikâye modu onu bölümlere ayırır: nerede görünür olursunuz, nerede evinizde hissedersiniz, aşk sizi nerede bulur, nerede bir şeyler inşa edersiniz. Her bölüm haritayı çizgilerinizin gerçekten geçtiği şehirlere götürür.',
            'home.story.b1': 'Güneş’ten Plüton’a her gezegen için bir bölüm, toplam on bölüm',
            'home.story.b2': 'Her çizginin yakın şehirlere gerçek uzaklığı',
            'home.story.b3': 'En çok vurgulanan yerlerinizin kısa listesi',
            'home.story.b4': 'İstediğiniz yeri arayın, hangi çizgilerin yakın olduğunu görün',
            'home.mock.t': 'Aşk sizi nerede bulur', 'home.mock.d': 'Venüs batan çizgisi · Lizbon’a 84 km',
            'home.calc.eyebrow': 'Perde arkası',
            'home.calc.h2': 'Çizgiler neden doğru yere düşüyor',
            'home.calc.1t': 'Gerçek konumlar', 'home.calc.1d': 'Güneş’ten Plüton’a tüm konumlar tam bir efemeristen gelir ve doğum tarihinizin ekvatoruna göre hesaplanır; eski doğum yıllarında çizgiler kaymaz.',
            'home.calc.2t': 'Doğru saat', 'home.calc.2d': 'Bir saatlik hata her çizgiyi 15° boylam kaydırır. Doğum tarihinizde geçerli olan saat dilimi ve yaz saati kurallarını biz buluruz.',
            'home.calc.3t': 'Test edildi', 'home.calc.3d': 'Her çizgideki her nokta bağımsız bir ufuk hesabıyla doğrulanır. Çizgi orada Venüs yükseliyordu diyorsa, gerçekten yükseliyordu.',
            'home.blog.eyebrow': 'Blogdan', 'home.blog.h2': 'On iki burç, mekân üzerine on iki farklı bakış', 'home.blog.all': 'Tüm yazılar',
            'home.faq.h2': 'Sık sorulan sorular',
            'faq.time.q': 'Tam doğum saatine ihtiyacım var mı?', 'faq.time.a': 'Evet. Çizgiler gökyüzünün açısına bağlıdır ve gökyüzü her dört dakikada bir derece döner. Bir saatlik hata, ekvatorda her çizgiyi yaklaşık 1.600 km kaydırır. Yalnızca saati yaklaşık biliyorsanız haritanızı da yaklaşık kabul edin.',
            'faq.good.q': 'Bir çizgi iyi mi kötü mü?', 'faq.good.a': 'Çizgi bir hüküm değil, bir vurgudur. Satürn yalnız yıllar da olabilir, sonunda bir şey inşa ettiğiniz yer de. Gezegen temayı söyler; onunla ne yapacağınız size kalır.',
            'faq.close.q': 'Bir çizgiye ne kadar yakın olmalıyım?', 'faq.close.a': 'Astrologlar genellikle bir çizgiyi yaklaşık 300 km içinde güçlü, 700 km’ye kadar hissedilir sayar. Bu bir sınır değil, kademeli bir geçiştir.',
            'faq.travel.q': 'Kısa seyahatlerde işe yarar mı?', 'faq.travel.a': 'Birçok kişi haritasını seyahat planlarken kullanır ve bir haftanın bir temayı fark etmek için yettiğini söyler. Seyahati bir taahhüt değil, bir deneme olarak düşünün.',
            'faq.sci.q': 'Bu bilimsel mi?', 'faq.sci.a': 'Astronomi kısmı gerçektir: bunlar, siz doğduğunuzda her gezegenin ufukta veya meridyende olduğu gerçek yerlerdir. Bunun hayatınız için ne anlama geldiği ise astrolojidir; bilimsel desteği olmayan sembolik bir gelenektir. Kanıt olarak değil, düşünme aracı olarak kullanın.',
            'faq.priv.q': 'Doğum bilgilerime ne oluyor?', 'faq.priv.a': 'Tarayıcınızda ve paylaşmayı seçtiğiniz bağlantıda kalır. Yer araması, öneri sunabilmek için yazdığınız metni Open-Meteo coğrafi kodlama servisine gönderir. Doğum tarihiniz ve saatiniz sunucularımıza hiçbir zaman gönderilmez.',
            'cta.h2': 'Haritanızı görmeye hazır mısınız?', 'cta.lede': 'Yaklaşık yirmi saniye ve bir doğum belgesi yeter.',

            'learn.eyebrow': 'Öğren', 'learn.h1': 'Konumsal astroloji, sade bir anlatımla',
            'learn.lede': 'Doğum haritanız, gökyüzünün Dünya’daki tek bir noktadan çekilmiş bir fotoğrafıdır. Konumsal astroloji basit bir soru daha sorar: aynı an, başka her yerden nasıl görünüyordu?',
            'learn.what.h2': 'Konumsal astroloji nedir?',
            'learn.what.p0': 'Astrokartografi olarak da bilinen konumsal astroloji, doğduğunuz anda her gezegenin nerede doğduğunu, battığını, tepede ve ayak altında olduğunu bulur ve bu dört konumu dünya haritası üzerinde çizgiler olarak çizer. Astrologlara göre bir çizginin yakınında geçirilen zaman o gezegenin temalarını öne çıkarır. Bu sembolik bir iddiadır; bilimsel olarak desteklenmez.',
            'learn.what.p1': 'Doğduğunuz anda her gezegen bir yerde doğuyor, başka bir yerde batıyor, bir meridyen boyunca tam tepede ve karşısındaki meridyen boyunca tam ayak altında bulunuyordu. Bu yerleri birleştirdiğinizde her gezegen için dünyayı saran dört çizgi elde edersiniz. Bu çizim, 1970’lerde Amerikalı astrolog Jim Lewis’in yaygınlaştırdığı astrokartografi haritasıdır.',
            'learn.what.p2': 'Astrolojik iddia şudur: bir gezegenin çizgilerinden birine yakın zaman geçirdiğinizde o gezegenin temaları öne çıkar. Doğum haritanızın yerini almaz; onun hangi kısımlarının nerede daha yüksek sesle konuştuğunu gösterir.',
            'learn.lines.h2': 'Yükselen, batan, tepede ve ayak altında çizgileri ne anlama gelir?',
            'learn.lines.note': 'Tepede ve ayak altında çizgileri kuzeyden güneye düz iner. Yükselen ve batan çizgileri eğridir, çünkü ufuk enlemle birlikte eğilir; kutuplara yakın yerlerde düz çizgilerle birleşirler.',
            'learn.use.h2': 'Haritanızı nasıl kullanırsınız',
            'learn.s1.t': 'Tek bir soruyla başlayın', 'learn.s1.d': 'Kariyer, aşk, ev, dinlenme, yeni bir başlangıç. Her seferinde biri. Harita dar bir soruya geniş bir sorudan çok daha iyi cevap verir.',
            'learn.s2.t': 'Uygun gezegeni seçin', 'learn.s2.d': 'Aşağıdaki temaları kullanın. İş için Güneş, Jüpiter ve Satürn’e; ilişkiler için Venüs ve Ay’a bakın.',
            'learn.s3.t': 'Uygun çizgiyi seçin', 'learn.s3.d': 'Kamusal hayat için tepede, ev için ayak altında, kendiniz için yükselen, başkaları için batan.',
            'learn.s4.t': 'Yakındaki şehirleri bulun', 'learn.s4.d': 'Hikâye modu her çizginin geçtiği şehirleri uzaklıklarıyla listeler. Yerler sekmesi yazdığınız herhangi bir yeri kontrol eder.',
            'learn.s5.t': 'Güvenmeden önce deneyin', 'learn.s5.d': 'Önce ziyaret edin. Gerçekte ne olduğuna bakın. Sonra sıradan gerçeklerle tartın: iş, insanlar, iklim, maliyet.',
            'learn.planets.h2': 'Gezegen temaları',
            'theme.Sun': 'özgüven, amaç, görünürlük, canlılık',
            'theme.Moon': 'aidiyet, rahatlık, aile, duygusal güven',
            'theme.Mercury': 'öğrenme, yazı, ticaret, sohbet',
            'theme.Venus': 'aşk, güzellik, keyif, insanlarla uyum',
            'theme.Mars': 'azim, cesaret, rekabet, sürtüşme',
            'theme.Jupiter': 'büyüme, fırsat, cömertlik, şans',
            'theme.Saturn': 'disiplin, sorumluluk, sabırla inşa',
            'theme.Uranus': 'özgürlük, yenilenme, sürpriz',
            'theme.Neptune': 'hayal gücü, maneviyat, özlem, sis',
            'theme.Pluto': 'yoğunluk, güç, derin değişim',
            'theme.North Node': 'yön, gelişim alanı, alışılmadık olan',
            'theme.Chiron': 'eski yaralar, iyileşme, öğretmek',
            'theme.Lilith': 'bağımsızlık, reddediş, evcilleşmemiş olan',
            'learn.method.h2': 'LocationalAstro çizgileri nasıl hesaplar?',
            'learn.method.p1': 'Çizgiler “in mundo” yöntemiyle çizilir: gök cisminin kendisinin ufukta veya meridyende olduğu yerler; standart astrokartografi yöntemi budur. Konumlar yer merkezlidir ve doğum tarihinizin gerçek ekvatoruna göredir. Ay düğümü ve Lilith ortalama noktalardır.',
            'learn.method.p2': 'Saatiniz, doğum yerinizin yaz saati dahil tarihsel saat dilimi kurallarıyla evrensel saate çevrilir. Kayıtlarınızın farklı olduğunu biliyorsanız farkı elle girebilirsiniz.',
            'learn.method.src': 'Kaynaklar: Güneş, Ay ve gezegen konumları için <a href="https://github.com/cosinekitty/astronomy" rel="noopener">Astronomy Engine</a>; Chiron’un yörüngesi için <a href="https://ssd.jpl.nasa.gov/horizons/" rel="noopener">NASA JPL Horizons</a>; tarihsel saat kuralları için <a href="https://www.iana.org/time-zones" rel="noopener">IANA saat dilimi veritabanı</a>. Arka plan için: <a href="https://en.wikipedia.org/wiki/Astrocartography" rel="noopener">Vikipedi’de astrokartografi (İngilizce)</a>.',
            'learn.all.h2': 'Her gezegenin çizgisi ne anlama gelir?',
            'learn.all.lede': 'Harita on üç gök cismi çizer: Güneş, Ay, Merkür’den Plüton’a sekiz gezegen, Ay’ın Kuzey Düğümü, Chiron ve Lilith. Her birinin dört çizgisi vardır; toplam elli iki eder. Aşağıdakiler, haritada bir çizgiye dokunduğunuzda gördüğünüz kısa yorumlardır.',
            'learn.all.cta': 'Bu çizgileri kendi haritamda göster',
            'learn.all.more': 'Ayrıntılı rehber (İngilizce)',
            'learn.faq.h2': 'Sık sorulan sorular',
            'faq.reloc.q': 'Astrokartografi ile relokasyon (yer değiştirme) haritası aynı şey mi?', 'faq.reloc.a': 'Hayır. Relokasyon haritası, doğum haritanızın tamamını tek bir yeni yer için, yeni evler ve açılarla yeniden çizer. Astrokartografi haritası ise tek bir şeyi bütün yerler için aynı anda gösterir: her gezegenin bir açının üzerinde olduğu yerleri. Çoğu kişi haritayı yerleri elemek, relokasyon haritasını da bunlardan birini incelemek için kullanır.',
            'faq.acc.q': 'Çizgiler ne kadar doğru?', 'faq.acc.a': 'Astronomi kısmı hassastır: gezegen konumları yaklaşık bir yay dakikası doğruluktadır; bu da yerde birkaç kilometre eder. Doğum saatiniz çok daha belirleyicidir. Dört dakikalık bir saat hatası her çizgiyi bir derece boylam, yani ekvatorda yaklaşık 110 km kaydırır.',
            'faq.best.q': 'Aşk, kariyer veya ev için en iyi çizgi hangisi?', 'faq.best.a': 'Tek bir en iyi çizgi yoktur ama gelenek başlangıç noktaları verir: ilişkiler için Venüs ve Ay, iş için Güneş, Jüpiter ve Satürn, ev için Ay. Sonra çizgi türünü hayatın ilgili alanıyla eşleştirin: partnerler için batan, kariyer için tepede, ev için ayak altında.',
            'faq.none.q': 'Yaşadığım yerin yakınından hiçbir çizgi geçmiyorsa?', 'faq.none.a': 'O zaman orada tek bir gezegen öne çıkmıyor demektir. Astrologlar bunu kötü bir işaret değil, nötr bir zemin olarak yorumlar. Herhangi bir yeri kontrol etmek için haritanızdaki Yerler sekmesini kullanın.',

            'map.none.h': 'Henüz doğum bilgisi yok', 'map.none.p': 'Ana sayfadan bir harita oluşturun, burada görünecek.', 'map.none.btn': 'Haritamı oluştur',
            'map.tab.story': 'Hikâye', 'map.tab.lines': 'Çizgiler', 'map.tab.places': 'Yerler',
            'map.share': 'Paylaş', 'map.save': 'Görseli kaydet', 'map.new': 'Yeni harita',
            'map.copied': 'Bağlantı panoya kopyalandı', 'map.saved': 'Görsel kaydedildi', 'map.savefail': 'Görsel kaydedilemedi. Ekran görüntüsü almayı deneyin.',
            'map.sun': 'Güneş', 'map.moon': 'Ay', 'map.rising': 'Yükselen',
            'map.showall': 'Tümünü göster', 'map.hideall': 'Tümünü gizle',
            'map.lines.note': 'Çizgilerini göstermek veya gizlemek için bir gezegene dokunun. Anlamı için haritadaki herhangi bir çizgiye dokunun.',
            'map.birth': 'Doğum yeri',
            'map.places.h': 'Herhangi bir yeri kontrol edin', 'map.places.p': 'Bir kasaba veya şehir yazın, hangi çizgilerinizin yakından geçtiğini görün.',
            'map.places.ph': 'Bir yer arayın…',
            'map.places.none': '{km} km içinde çizgi yok. Haritanızda burası sakin bir bölge: tek bir gezegen baskın değil.',
            'map.places.within': '{km} km içindeki çizgiler',
            'map.km': '{n} km', 'map.on': 'çizginin üzerinde',
            'map.tz': 'Kullanılan saat: {offset}',
            'story.prev': 'Geri', 'story.next': 'İleri', 'story.start': 'Hikâyeye başla', 'story.restart': 'Baştan başla',
            'story.of': 'Bölüm {a} / {b}',
            'story.intro.k': 'Hikâye haritanız',
            'story.intro.h': '{place} doğumlu',
            'story.intro.p1': 'Güneş {sun}, Ay {moon}, yükselen {rising}. Harita bu; şimdi Dünya’da nereye düştüğüne bakalım.',
            'story.intro.p2': 'Her bölüm bir gezegeni ele alır ve sizi dört çizgisine en yakın şehirlere götürür. Uzaklıklar çizgiden şehir merkezine ölçülür. Yakın olan daha güçlüdür.',
            'story.intro.birth': 'Doğum yerinizin yakınından geçen çizgiler:',
            'story.intro.nobirth': 'Doğum yerinizin 700 km yakınından hiçbir çizgi geçmiyor. Astrologlar bunu nötr bir başlangıç olarak yorumlar: en güçlü yerleriniz, gittiğiniz yerlerdir.',
            'story.nohits': 'Bu gezegenin çizgileri listemizdeki şehirlere 700 km’den uzak kalıyor. Açık okyanustan veya seyrek yerleşimli bölgelerden geçiyorlar. Belirli bir yeri kontrol etmek için Yerler sekmesini kullanın.',
            'story.end.k': 'Kısa liste', 'story.end.h': 'En çok vurgulanan yerleriniz',
            'story.end.p': 'Bu şehirler aynı anda birkaç çizginize en yakın olanlar. Vurgu, kolaylık demek değildir: bilet almadan önce hangi gezegenlerin işin içinde olduğunu okuyun.',
            'story.end.none': 'Listedeki şehirlerin hiçbiri aynı anda birkaç çizgiye yakın değil. Haritanız yoğunlaşmış değil, yayılmış.',
            'story.Sun.k': 'Bölüm: Güneş', 'story.Sun.h': 'Nerede görünür olursunuz',
            'story.Sun.p': 'Güneş çizgileri görünürlük ve canlılıkla ilgilidir. Yakınlarında insanlar sizi fark eder, sizden bir şeyler bekler ve adınızı hatırlar. Öne çıkmak için iyi; ortadan kaybolmak istiyorsanız yorucu.',
            'story.Moon.k': 'Bölüm: Ay', 'story.Moon.h': 'Nerede evinizde hissedersiniz',
            'story.Moon.p': 'Ay çizgileri aidiyetle ilgilidir. Yakınlarındaki yerler, nedenini söyleyemeden bile çabucak tanıdık gelir. Duygular burada yüzeye daha yakındır; rahat olanlar da, diğerleri de.',
            'story.Mercury.k': 'Bölüm: Merkür', 'story.Mercury.h': 'Fikirler nerede hareketlenir',
            'story.Mercury.p': 'Merkür çizgileri konuşmayı, yazmayı, öğrenmeyi ve ticareti destekler. Yakınlarında hayat hareketli ve bağlantılıdır: daha çok mesaj, daha çok iş, daha ilginç yabancılar.',
            'story.Venus.k': 'Bölüm: Venüs', 'story.Venus.h': 'Aşk sizi nerede bulur',
            'story.Venus.p': 'İnsanların ilk sorduğu çizgiler Venüs çizgileridir. Sevgi, güzellik ve insanlarla uyumla ilişkilendirilir. Burada hayat daha yumuşak gelir ve genellikle sevilirsiniz.',
            'story.Mars.k': 'Bölüm: Mars', 'story.Mars.h': 'Nerede harekete geçersiniz',
            'story.Mars.p': 'Mars çizgileri ısı getirir. Enerji, hırs ve iştah artar; tartışmalar da. Buralar dinlenmek için değil, antrenman yapmak, yarışmak ve bir şeylere başlamak içindir.',
            'story.Jupiter.k': 'Bölüm: Jüpiter', 'story.Jupiter.h': 'Kapılar nerede açılır',
            'story.Jupiter.p': 'Jüpiter çizgileri geleneksel olarak şanslı sayılır: büyüme, cömertlik, deneme alanı. Burada her şey büyümeye meyillidir; fırsatlar, özgüven ve bazen harcamalarınız da.',
            'story.Saturn.k': 'Bölüm: Satürn', 'story.Saturn.h': 'Nerede inşa edersiniz',
            'story.Saturn.p': 'Satürn çizgileri emek ister, karşılığında yapı verir. Yakınlarında hayat daha ağır ve yavaş gelebilir, ama yaptığınız şey kalıcı olur. Uzun soluklu projelerin yeri.',
            'story.Uranus.k': 'Bölüm: Uranüs', 'story.Uranus.h': 'Kendinizi nerede yeniden yaratırsınız',
            'story.Uranus.p': 'Uranüs çizgileri yerleşik olanı sarsar. Beklenmedik olanı bekleyin: ani plan değişiklikleri, alışılmadık insanlar, evdekilerin tanıyamayacağı bir siz.',
            'story.Neptune.k': 'Bölüm: Neptün', 'story.Neptune.h': 'Nerede hayal kurarsınız',
            'story.Neptune.p': 'Neptün çizgileri güzel ve bulanıktır. Hayal gücü, müzik ve manevi hayat derinleşir; evrak işleri, teslim tarihleri ve net muhakeme erir. Ziyaret etmek harika, iş yürütmek daha zor.',
            'story.Pluto.k': 'Bölüm: Plüton', 'story.Pluto.h': 'Nerede değişirsiniz',
            'story.Pluto.p': 'Plüton çizgileri yoğundur. Gömülü olan yüzeye çıkar ve nadiren geldiğiniz gibi ayrılırsınız. İnsanlar bir şeyin bitmesine hazır olduklarında buralara bilerek gider.',

            'line.Sun.AC': 'Burada fark edilirsiniz. Özgüven ve canlılık artar; sizden öncülük beklentisi de.',
            'line.Sun.DC': 'Hayatınıza güçlü, kendinden emin insanlar girer. Ortaklıklar sizi ışığa çıkarır ya da ışıktaki birinin yanına koyar.',
            'line.Sun.MC': 'İşinizle tanınacağınız bir yer. Takdir daha kolay gelir, sorumlulukla birlikte.',
            'line.Sun.IC': 'Sıcak ve gurur duyulan bir yuva. Aile ve kökler kimliğinizin merkezine yerleşir.',
            'line.Moon.AC': 'Daha çok hissedersiniz ve insanlar yanınızda rahat eder. Ruh hâlleri yüzeye daha yakındır.',
            'line.Moon.DC': 'Şefkatli, tanıdık gelen ilişkiler. Burada duygusal güveni başkalarında ararsınız.',
            'line.Moon.MC': 'İnsanlarla ilgilenen bir iş ve size sıcak yaklaşan bir çevre. Özel hayatınız daha görünür olur.',
            'line.Moon.IC': 'Klasik “ev gibi” çizgisi. Derin bir rahatlık, aile ve anıların güçlü çekimi.',
            'line.Mercury.AC': 'Hızlı, meraklı, konuşkan. Okumak, yazmak ya da kendinizi yeniden tanıtmak için iyi bir yer.',
            'line.Mercury.DC': 'İnsanlarla sohbet yoluyla tanışırsınız. Zihinsel ortaklıklar; bolca pazarlık.',
            'line.Mercury.MC': 'Sözlere, fikirlere veya ticarete dayalı bir itibar. Öğretmenlik, medya ve satış için iyi.',
            'line.Mercury.IC': 'Kitaplarla, misafirlerle ve sohbetle dolu hareketli bir ev. Çalışmak için iyi; sessizlik için pek değil.',
            'line.Venus.AC': 'Çekici ve sevilmesi kolay biri olarak görünürsünüz. Stil, sanat ve keyif hayatta daha çok yer tutar.',
            'line.Venus.DC': 'Bir partnerle tanışmayla en sık ilişkilendirilen çizgi. Sevgi ve iş birliği başkaları aracılığıyla gelir.',
            'line.Venus.MC': 'İşinizde sevilirsiniz. Sanat, tasarım, ağırlama, diplomasi ve cazibeye dayanan her işi destekler.',
            'line.Venus.IC': 'Güzel ve huzurlu bir ev. Rahatlık kolay gelir; hırs tatile çıkabilir.',
            'line.Mars.AC': 'Daha fazla azim, cesaret ve fiziksel enerji. Daha fazla sabırsızlık da. Spor ve yeni başlangıçlar için iyi.',
            'line.Mars.DC': 'Tutkulu, rekabetçi ilişkiler. İnsanlar burada sizi zorlar; bu sizi bileyebilir de, yıpratabilir de.',
            'line.Mars.MC': 'Açıkta bir hırs. Çok çalışır, sıkı yarışırsınız; otoriteyle çatışmalara dikkat.',
            'line.Mars.IC': 'Huzursuz bir ev hayatı. Tadilat ve büyük fiziksel işler için iyi; tartışmalar kolay başlar.',
            'line.Jupiter.AC': 'İyimserlik ve büyüme alanı. İnsanlar sizi cömert ve şanslı görür, siz de öyle davranırsınız.',
            'line.Jupiter.DC': 'Yardımsever partnerler, akıl hocaları ve destekçiler. İyi şeyler başkaları aracılığıyla gelir.',
            'line.Jupiter.MC': 'Geleneksel başarı çizgisi. Kariyer fırsatları, daha geniş bir erişim ve iyi bir ad.',
            'line.Jupiter.IC': 'Cömert bir yuva ve bolluk hissi. Kök salmak ya da aileyi büyütmek için iyi.',
            'line.Saturn.AC': 'Daha ciddi ve kendine yeten biri olursunuz. Yalnız hissettirebilir; sizi güçlü de kılabilir.',
            'line.Saturn.DC': 'Bağlılık isteyen, bazen talepkâr ilişkiler. Daha yaşlı ya da yerleşik partnerler; net yükümlülükler.',
            'line.Saturn.MC': 'Yavaş ama sağlam bir kariyer inşası. Takdir uzun yoldan kazanılır ve kalıcı olur.',
            'line.Saturn.IC': 'Ev sizden çok şey ister: görevler, onarımlar, aile sorumluluğu. Yükü kabul ederseniz istikrar.',
            'line.Uranus.AC': 'Farklı olmakta özgür hissedersiniz. Görünüşte, planlarda ve yönde ani değişiklikler.',
            'line.Uranus.DC': 'Alışılmadık insanlar ve öngörülemeyen ilişkiler. Heyecan verici, nadiren durağan.',
            'line.Uranus.MC': 'Sıra dışı bir kariyer yolu. Teknoloji, icat ve kendi işinizi yapmak için iyi.',
            'line.Uranus.IC': 'Yerleşik olmayan bir ev. Sık taşınmalar, alışılmadık yaşam düzenleri, aile kalıplarından kopuş.',
            'line.Neptune.AC': 'Duyarlı, hayalperest, biraz ele avuca sığmaz. Sanat ve manevi hayat için ilham verici; sınırlar bulanıklaşır.',
            'line.Neptune.DC': 'Romantik, idealize edilmiş ilişkiler. Bağlanmadan önce insanları net görün.',
            'line.Neptune.MC': 'Sanat, müzik, sinema, şifa ya da inanç alanında iş. Kamusal imaj göz alıcı da olabilir, sadece belirsiz de.',
            'line.Neptune.IC': 'Gerçek ya da mecazi anlamda su kenarında bir sığınak. Dinlendirici; sürüklenmek kolay.',
            'line.Pluto.AC': 'Yoğunluk. Ciddiye alınırsınız ve derinden değişirsiniz. Sizin için sıradan bir yer değil.',
            'line.Pluto.DC': 'Sizi dönüştüren, ya hep ya hiç ilişkiler. Kontrol isteğine dikkat; sizinkine de, onlarınkine de.',
            'line.Pluto.MC': 'İşinizde güç ve etki; beraberinde gelen yakın takip de.',
            'line.Pluto.IC': 'Aile geçmişi yüzeye çıkar. Geçmişle yüzleşmek ve temelden yeniden kurmak için bir yer.',
            'line.North Node.AC': 'Sizi olmakta olduğunuz kişiye doğru çeken bir yer. Önce yabancı, sonra uygun.',
            'line.North Node.DC': 'Önemli hissettiren karşılaşmalar. Buradaki insanlar size ileriyi gösterir.',
            'line.North Node.MC': 'Bir çağrı gibi hissettiren iş. Yön netleşir.',
            'line.North Node.IC': 'Büyürken tanımadığınız bir aidiyet duygusu. Yeni kökler.',
            'line.Chiron.AC': 'Eski hassasiyetler açığa çıkar ve nihayet üzerinde çalışılabilir. Başkaları sizi anlayan biri olarak görür.',
            'line.Chiron.DC': 'İlişkiler hassas noktalara dokunur. İyileşme, iki yönde de, başkaları aracılığıyla gelir.',
            'line.Chiron.MC': 'Sizin için zor olandan beslenen bir yardımcı, şifacı ya da öğretmen olarak çalışmak.',
            'line.Chiron.IC': 'Aile yaraları ilgilenilmek üzere ortaya çıkar. Yavaş, özel bir onarım.',
            'line.Lilith.AC': 'Memnun etmeye daha az isteklisiniz. Bağımsızlık, çekicilik ve küçülmeyi reddediş.',
            'line.Lilith.DC': 'Çekici ama karmaşık yakınlaşmalar. İlişkilerdeki güç dengelerini görmezden gelmek zor.',
            'line.Lilith.MC': 'Bir kuralı bozan kamusal bir rol. Kalıba uymamanızla tanınırsınız.',
            'line.Lilith.IC': 'Ailenin konuşmadığı şeyler. Özel bir şeyi geri almak için bir yer.',

            'p.Sun': 'Güneş', 'p.Moon': 'Ay', 'p.Mercury': 'Merkür', 'p.Venus': 'Venüs', 'p.Mars': 'Mars',
            'p.Jupiter': 'Jüpiter', 'p.Saturn': 'Satürn', 'p.Uranus': 'Uranüs', 'p.Neptune': 'Neptün', 'p.Pluto': 'Plüton',
            'p.North Node': 'Kuzey Düğümü', 'p.Chiron': 'Chiron', 'p.Lilith': 'Lilith',
            'a.AC': 'yükselen', 'a.DC': 'batan', 'a.MC': 'tepede', 'a.IC': 'ayak altında',
            's.Aries': 'Koç', 's.Taurus': 'Boğa', 's.Gemini': 'İkizler', 's.Cancer': 'Yengeç', 's.Leo': 'Aslan', 's.Virgo': 'Başak',
            's.Libra': 'Terazi', 's.Scorpio': 'Akrep', 's.Sagittarius': 'Yay', 's.Capricorn': 'Oğlak', 's.Aquarius': 'Kova', 's.Pisces': 'Balık'
        }
    };

    var lang = 'en';

    function t(key, vars) {
        var s = (STR[lang] && STR[lang][key]);
        if (s === undefined) s = STR.en[key];
        if (s === undefined) return key;
        if (vars) {
            Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
        }
        return s;
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function apply(scope) {
        scope = scope || document;
        scope.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            if (STR.en[key] === undefined) return;
            if (el.hasAttribute('data-i18n-html')) el.innerHTML = t(key); else el.textContent = t(key);
        });
        scope.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
            el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
        });
        document.documentElement.lang = lang;
        var btn = document.getElementById('langBtn');
        if (btn) {
            btn.textContent = lang === 'en' ? 'TR' : 'EN';
            btn.setAttribute('aria-label', lang === 'en' ? 'Türkçe' : 'English');
        }
    }

    var listeners = [];
    function setLang(next, silent) {
        if (!STR[next]) next = 'en';
        lang = next;
        try { localStorage.setItem('preferred_language', lang); } catch (e) { /* private mode */ }
        if (typeof document !== 'undefined') apply();
        if (!silent) listeners.forEach(function (fn) { fn(lang); });
    }

    function init() {
        var fromUrl = null, saved = null;
        try { fromUrl = new URLSearchParams(location.search).get('lang'); } catch (e) { /* ignore */ }
        try { saved = localStorage.getItem('preferred_language'); } catch (e) { /* ignore */ }
        // Pages under /tr/ are the Turkish editions and are always Turkish.
        var onTr = /^\/tr\//.test(location.pathname);
        setLang(onTr ? 'tr' : (STR[fromUrl] ? fromUrl : (STR[saved] ? saved : 'en')), true);
        // A page that exists in both languages names its counterpart in
        // <html data-lang-alt>; the button then goes there instead of
        // translating in place, so each language keeps its own address.
        var alt = document.documentElement.getAttribute('data-lang-alt');
        var btn = document.getElementById('langBtn');
        if (btn) btn.addEventListener('click', function () {
            var next = lang === 'en' ? 'tr' : 'en';
            if (alt && onTr !== (next === 'tr')) {
                try { localStorage.setItem('preferred_language', next); } catch (e) { /* private mode */ }
                location.href = alt + location.hash;
                return;
            }
            setLang(next);
        });
    }

    root.I18N = {
        t: t, esc: esc, apply: apply, init: init, setLang: setLang,
        lang: function () { return lang; },
        onChange: function (fn) { listeners.push(fn); },
        STR: STR
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.I18N;
})(typeof self !== 'undefined' ? self : this);
