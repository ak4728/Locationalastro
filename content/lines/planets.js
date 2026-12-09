// Long-form text for the /lines/<planet>/ pages. Plain text only; a link is
// written [label](/path). The one-line readings shown beside each heading come
// from js/i18n.js, so they always match the map.
module.exports = {
    Sun: {
        lede: 'The Sun line is the one to read when the question is “where would I be seen?” It is about visibility, confidence and purpose, and it asks for something in return: you have to be willing to stand in the light.',
        short: 'A Sun line marks where the Sun was rising, setting, overhead or underfoot when you were born. Astrologers link those places with vitality, recognition and a stronger sense of who you are.',
        AC: 'On the rising line the Sun colours you directly. People tend to describe feeling more like themselves here, with more energy in the morning and less patience for hiding. The cost is that you are harder to overlook, so it suits a period when you want to lead something, not one when you want to recover quietly.',
        DC: 'On the setting line the Sun shows up in other people. You meet confident, central characters, and partnerships tend to put someone in the spotlight. It is worth asking whose light it is: this line can make you the public half of a pair, or the person standing next to one.',
        MC: 'Overhead is the Sun line people move for. Work becomes more visible, and credit finds you more easily than it does elsewhere. So do expectations. It suits anyone building a name, running something, or stepping into a role where being recognised is part of the job.',
        IC: 'Underfoot, the Sun warms private life instead of public life. Home becomes a source of pride, family takes a larger place in your sense of identity, and you may find you want to host. It is a good line for putting down roots that you are glad to show people.',
        good: ['Starting a public-facing role or business', 'Recovering confidence after a flat period', 'Being noticed by the people who decide things', 'Any work where your name is the product'],
        hard: ['Anonymity and rest', 'Sharing credit gracefully', 'Periods when you need to be a beginner without an audience'],
        test: 'Spend a week on the line with one thing to present: a talk, a pitch, a portfolio. Notice whether people respond to you more readily than at home, and whether the attention feels like fuel or like pressure.'
    },
    Moon: {
        lede: 'The Moon line answers a different question from most of the map: not “where would I succeed?” but “where would I feel at home?” It is about belonging, comfort and the people who count as family.',
        short: 'A Moon line marks where the Moon was on the horizon or the meridian at your birth. Astrologers associate those places with emotional safety, familiarity and a stronger pull toward home and family.',
        AC: 'On the rising line you are more open and more easily moved. Strangers tend to confide in you, and places feel familiar quickly. The same openness means moods run closer to the surface, so a hard week here is felt in full.',
        DC: 'The setting line draws caring, familiar-feeling people toward you. Relationships here are built on looking after each other, which is lovely when it is mutual and heavy when one person does all the tending. It is a classic line for meeting someone who feels like family early on.',
        MC: 'Overhead, the Moon turns care into a public role. It favours work with children, food, housing, health and anything where people need to trust you with ordinary life. Your private circumstances are also more visible, which matters if you prefer to keep work and home apart.',
        IC: 'This is the line people mean when they say a place “just felt like home”. Underfoot, the Moon is in its natural position: rest comes easily, memory is strong, and family ties tighten. If the question is where to settle, start here.',
        good: ['Settling down or raising a family', 'Recovering after a draining stretch', 'Work built on care and trust', 'Feeling known by neighbours'],
        hard: ['Emotional distance when you need it', 'Leaving, once you have stayed a while', 'Keeping moods out of decisions'],
        test: 'Visit without an itinerary. The Moon shows in ordinary days: whether you sleep well, whether you cook, whether the second morning already feels like a routine. A packed sightseeing schedule will hide it.'
    },
    Mercury: {
        lede: 'The Mercury line is the busiest on the map. It favours anyone who works with words, numbers, deals or students, and it tends to fill a calendar faster than any other planet.',
        short: 'A Mercury line marks where Mercury was rising, setting, overhead or underfoot at your birth. Astrologers link those places with learning, communication, trade and a quicker pace of life.',
        AC: 'On the rising line your own mind speeds up. You talk more, read more and find it easier to try on a new way of presenting yourself. It is a good place to study or to write the thing you have been postponing; it is a poor one for switching off.',
        DC: 'The setting line brings people who want to talk. Friendships and partnerships start in conversation, and agreements of every kind, from contracts to house rules, get negotiated in detail. It suits work that depends on clients and collaborators.',
        MC: 'Overhead, Mercury builds a reputation on what you say, write or sell. Teachers, journalists, analysts, traders and developers tend to like this line. The risk is being known as clever before being known as reliable, so finish things here.',
        IC: 'Underfoot, the household itself gets talkative: books on every surface, visitors, a steady hum of messages. It is an excellent line for a student or a writer working from home, and a tiring one if home is where you go for silence.',
        good: ['A degree, a language or a qualification', 'Writing, teaching, media and sales', 'Building a network quickly', 'Short stays with a clear task'],
        hard: ['Deep rest', 'Long, quiet concentration without interruption', 'Decisions that need feeling more than analysis'],
        test: 'Bring a piece of work that needs words and count the output. Mercury is easy to measure: pages written, meetings booked, things learned in a week compared with a normal week at home.'
    },
    Venus: {
        lede: 'The Venus line is the first one most people look for. It is linked with love, beauty and being liked, and it is the easiest planet on the map to enjoy. It is also the easiest to coast on.',
        short: 'A Venus line marks where Venus was on the horizon or the meridian at your birth. Astrologers associate those places with affection, attraction, pleasure, art and ease with other people.',
        AC: 'On the rising line the effect is on how you come across. People find you easier to like, you take more care with how you look, and pleasure takes up more of the week. It is a kind line for anyone who has felt invisible or unwelcome elsewhere.',
        DC: 'The setting line is the one traditionally read for meeting a partner, because the setting point of a chart describes other people. Affection, cooperation and good company arrive through the people you meet. It does not choose well for you, so the usual judgement still applies.',
        MC: 'Overhead, Venus makes you popular in your work. It favours art, design, fashion, hospitality, diplomacy and any job where charm is a professional skill. Things come a little too easily here, which is pleasant and not always good for the work.',
        IC: 'Underfoot, Venus gives a beautiful, peaceful home. Comfort is easy to arrange and hard to leave. People on this line often describe a drop in ambition that they do not mind at all, which is worth knowing before you move there to build a company.',
        good: ['Meeting people, romantically or otherwise', 'Creative and design work', 'Holidays, honeymoons and recovery', 'Making a home you love being in'],
        hard: ['Discipline and saving money', 'Hard conversations you would prefer to skip', 'Ambition, especially on the underfoot line'],
        test: 'Go for a long weekend and pay attention to other people, not scenery: how quickly conversations start, whether invitations arrive, how you are treated in shops and cafes. Compare it honestly with a city that has no Venus line.',
        seeAlso: 'If the question is specifically about relationships, read the setting line first and then the [goal-by-goal relocation guide](/where-should-i-live/).'
    },
    Mars: {
        lede: 'The Mars line brings heat. It raises energy, appetite and nerve, and it raises friction along with them. Used on purpose it is one of the most productive lines on the map; lived on by accident it is one of the most tiring.',
        short: 'A Mars line marks where Mars was rising, setting, overhead or underfoot when you were born. Astrologers link those places with drive, courage, competition and conflict.',
        AC: 'On the rising line the energy is yours. You wake earlier, train harder and start things without waiting for permission. You are also quicker to anger and more likely to rush, so it suits a defined push, such as a training block or a launch, better than an open-ended stay.',
        DC: 'The setting line puts Mars in the people you meet. Relationships are passionate and competitive, and rivals appear as readily as lovers. Some people do their best work with someone pushing them; if that is you, this line is useful. If conflict drains you, it will.',
        MC: 'Overhead, ambition is out in the open. You work hard, compete hard and are seen doing both. It favours athletes, founders, surgeons, soldiers and anyone whose job rewards decisiveness. Clashes with bosses and authorities are the known hazard.',
        IC: 'Underfoot, the heat is at home. It is a good line for renovating, building and physical projects around the house, and a hard one for domestic peace. Arguments start over small things, so shared households need more patience than usual here.',
        good: ['Sport, training and physical goals', 'Starting something that needs nerve', 'Competitive industries', 'Short, intense stays with an end date'],
        hard: ['Rest and convalescence', 'Diplomacy', 'Sharing a small flat', 'Staying past the point where the push is finished'],
        test: 'Set a physical or professional target for a fixed period, thirty to ninety days, and leave when it ends. Mars is best judged by what you got done and by how short your temper became.'
    },
    Jupiter: {
        lede: 'The Jupiter line has the best reputation on the map. It is the traditional line of luck, growth and opportunity, and it mostly earns it. Its fault is excess: things get bigger here, including the ones you did not want more of.',
        short: 'A Jupiter line marks where Jupiter was on the horizon or the meridian at your birth. Astrologers associate those places with expansion, generosity, optimism and good fortune.',
        AC: 'On the rising line the growth is personal. You feel more optimistic and act more generously, and people respond in kind. It is a good place to regain faith in a plan. Appetite grows too, for food, travel and commitments, so watch what you say yes to.',
        DC: 'The setting line brings benefactors: mentors, patrons, generous partners, clients who pay on time. Good things arrive through other people here, which makes it a strong line for anyone whose work depends on introductions.',
        MC: 'Overhead is the traditional success line and the single most requested placement in astrocartography. Careers widen, reputations travel, and opportunities turn up from further afield. It rewards people who already have something to offer; it enlarges what is there.',
        IC: 'Underfoot, Jupiter enlarges private life. Homes are bigger or fuller, families grow, and there is a settled sense of having enough. It is less famous than the overhead line and often the better one to live on, as the [Sagittarius essay on the blog](/blog/sagittarius-and-the-problem-of-elsewhere) argues.',
        good: ['Career growth and wider reach', 'Study, publishing and teaching', 'Finding mentors and backers', 'Putting down generous roots'],
        hard: ['Budgets', 'Knowing when you have enough', 'Finishing, as opposed to starting, large projects'],
        test: 'Bring something real to offer, such as a product, a body of work or a proposal, and see how far it travels in a month. Jupiter multiplies; arriving with nothing to multiply is the usual reason people are disappointed by it.'
    },
    Saturn: {
        lede: 'The Saturn line has the worst reputation on the map, and it deserves a fairer hearing. It is slow, demanding and sometimes lonely. It is also where people build the things that last.',
        short: 'A Saturn line marks where Saturn was rising, setting, overhead or underfoot when you were born. Astrologers link those places with discipline, responsibility, limits and long-term achievement.',
        AC: 'On the rising line you become more serious and more self-reliant. Others read you as older and more capable than you may feel. The first year is often hard and solitary; people who stay tend to describe coming out of it with a spine they did not have before.',
        DC: 'The setting line brings relationships with weight: commitments, contracts, older or more established partners, clear duties on both sides. Casual does not last long here. It suits anyone ready for a serious partnership, in business or otherwise.',
        MC: 'Overhead, Saturn builds a career the slow way. Promotion is earned, not granted, and nothing comes early. What does come tends to stay: a qualification, a senior post, a reputation for being the one who can be trusted with difficult things.',
        IC: 'Underfoot, home asks a lot. There are repairs, duties and family responsibilities, and the house itself may be old or need work. In return the line offers stability, and it is a common one for people who end up caring for a parent or holding a family together.',
        good: ['A ten-year project', 'Professional qualifications', 'Becoming an authority in a field', 'Stability after a chaotic period'],
        hard: ['Fun in the first year', 'Quick results', 'Staying cheerful without a support network'],
        test: 'Saturn cannot be tested in a weekend. If a short visit feels grey and difficult, that is consistent with the line and not a verdict on it. Judge it by asking what you would be willing to work on there for years.',
        seeAlso: 'The longer argument for this line is in the Capricorn essay on the [blog](/blog/).'
    },
    Uranus: {
        lede: 'The Uranus line is where the pattern breaks. It is linked with freedom, invention and surprise, and it suits people who feel stuck far better than people who want to settle.',
        short: 'A Uranus line marks where Uranus was on the horizon or the meridian at your birth. Astrologers associate those places with sudden change, independence, originality and disruption.',
        AC: 'On the rising line you feel free to be different. People change their appearance, their name, their field. Plans made here rarely survive contact with the place. It is an excellent line for reinvention and a poor one for anyone who needs to know what next year looks like.',
        DC: 'The setting line brings unusual people: friends and partners unlike anyone you knew before, arriving and sometimes leaving without warning. Relationships are exciting and seldom settled. It widens your idea of who you could know.',
        MC: 'Overhead, the career path stops being a path. It favours technology, science, invention, activism and self-employment, and it tends to produce abrupt changes of direction. People on this line often end up doing work that had no name when they arrived.',
        IC: 'Underfoot, home is unsettled. Frequent moves, shared or unconventional housing and a clean break from how the family did things are all typical. It is liberating for anyone leaving a constricting background and wearing for anyone who wants to unpack properly.',
        good: ['Getting unstuck', 'Technology and invention', 'Leaving a role or identity that no longer fits', 'Meeting people outside your usual circle'],
        hard: ['Routine and long leases', 'Predictable income', 'Sleep, for some people'],
        test: 'Go without fixed plans and see what happens to the ones you do make. Uranus shows as interruption: note how many things turned out differently from how you arranged them, and whether that felt like freedom or like chaos.'
    },
    Neptune: {
        lede: 'The Neptune line is the most romantic on the map and the hardest to see clearly. It is linked with imagination, music, faith and longing, and with the fog that comes with them.',
        short: 'A Neptune line marks where Neptune was rising, setting, overhead or underfoot when you were born. Astrologers link those places with inspiration, spirituality, idealism and confusion.',
        AC: 'On the rising line your own outline softens. You are more sensitive, more imaginative and easier to influence. Artists and people on retreat often love it. Practical self-management suffers: time slips, boundaries blur, and it is harder to say what you want.',
        DC: 'The setting line idealises other people. Relationships begin as something out of a film, and it can take a long time to see the actual person. That is not a reason to avoid it, only to keep one clear-headed friend informed.',
        MC: 'Overhead, Neptune favours work in art, music, film, healing and religion, and any role where an image or a feeling is the product. Public reputation can be glamorous. It can also be vague, with people unsure what exactly you do.',
        IC: 'Underfoot, home becomes a retreat, often near water. It is deeply restful and very easy to drift in. Months pass. For a sabbatical, a convalescence or a period of creative work with no deadline, few lines are better.',
        good: ['Art, music and writing without a deadline', 'Retreats and spiritual practice', 'Holidays by the sea', 'Recovering from burnout'],
        hard: ['Contracts, accounts and deadlines', 'Seeing people as they are', 'Leaving on the date you intended'],
        test: 'Visit before you move, and decide in advance what would count as evidence. Neptune places feel wonderful on arrival almost by definition, so the useful question is how well your practical life held up by week three.',
        seeAlso: 'The Pisces essay on the [blog](/blog/) sets out a visiting-versus-living rule for this line.'
    },
    Pluto: {
        lede: 'The Pluto line is the most intense on the map. It is linked with power, endings and deep change, and people rarely describe their time on it as pleasant. They quite often describe it as necessary.',
        short: 'A Pluto line marks where Pluto was on the horizon or the meridian at your birth. Astrologers associate those places with transformation, intensity, power and whatever has been buried.',
        AC: 'On the rising line the change happens to you. You are taken more seriously, you take yourself more seriously, and parts of your old identity do not survive the stay. It is not a casual place. People go when they are ready for a chapter to close.',
        DC: 'The setting line brings all-or-nothing relationships. The people you meet matter enormously and change you. Control is the recurring theme, both theirs and yours, so it pays to notice early who is deciding things.',
        MC: 'Overhead, Pluto gives influence in your work and the scrutiny that goes with it. It suits research, investigation, psychology, finance, politics and crisis work. Power struggles in professional life are the cost of admission.',
        IC: 'Underfoot, the past comes up: family history, inheritance, old houses with things in the walls. It is a line for dealing with what was left unfinished and rebuilding from the foundations, sometimes literally.',
        good: ['Therapy and deep personal work', 'Research and investigation', 'Ending one phase of life decisively', 'Work that requires facing hard things'],
        hard: ['Lightness', 'Trusting easily', 'A quiet year'],
        test: 'Do not test Pluto for fun. If you are considering a place on this line, ask what in your life you are prepared to see end, and talk to someone who knows you well before you go.'
    },
    'North Node': {
        lede: 'The North Node is not a planet. It is the point where the Moon’s path crosses the Sun’s, and astrologers read it as a direction of growth. Its lines mark places that feel unfamiliar and, in time, right.',
        short: 'A North Node line marks where the Moon’s mean ascending node was on the horizon or the meridian at your birth. Astrologers link those places with purpose, growth and meetings that seem to point you forward.',
        AC: 'On the rising line the place pulls you toward a version of yourself you have not practised being. It is often uncomfortable at first, the way new skills are, and then begins to fit. People describe it as growing into something.',
        DC: 'The setting line is known for meetings that feel significant: a teacher, a partner, a colleague who changes your course. The people here tend to push you on, which is not always what you wanted from them at the time.',
        MC: 'Overhead, work takes on the feeling of a calling. Direction becomes clearer, and it is easier to tell which opportunities belong to you. It suits anyone choosing between a safe path and the one they keep thinking about.',
        IC: 'Underfoot, the Node offers a kind of belonging you did not grow up with: new roots, chosen family, a home that looks nothing like the one you came from and suits you better.',
        good: ['Choosing a direction', 'Leaving a comfortable rut', 'Meeting mentors', 'Building a life unlike the one you were handed'],
        hard: ['Comfort in the first months', 'Relying on old habits and old strengths'],
        test: 'Notice what the place asks of you that home never did. The Node is read as a growth edge, so the sign that it is working is a manageable level of discomfort in a direction you actually want to go.'
    },
    Chiron: {
        lede: 'Chiron is a small body orbiting between Saturn and Uranus, and astrologers call it the wounded healer. Its lines mark places where an old hurt is easier to reach, and so easier to mend.',
        short: 'A Chiron line marks where Chiron was rising, setting, overhead or underfoot when you were born. Astrologers associate those places with old wounds, healing, and the ability to help others with what was hard for you.',
        AC: 'On the rising line old sensitivities come to the surface. That is uncomfortable, and it is also the point: things that could not be worked on elsewhere can be worked on here. Other people tend to see you as someone who understands.',
        DC: 'The setting line puts the sore spot in relationships. People here touch what hurts, usually without meaning to, and healing runs in both directions. It is a line for learning to be close to others without the old defences.',
        MC: 'Overhead, Chiron favours work as a helper, healer, counsellor or teacher, especially work that draws on your own difficult experience. It rarely brings glamour. It often brings the sense of being useful.',
        IC: 'Underfoot, family wounds come up to be tended. The mending is slow and private, and it concerns where you came from. Some people return to a childhood place on this line for exactly that reason.',
        good: ['Therapy and recovery', 'Training as a healer or teacher', 'Making peace with family history', 'Helping people who are where you once were'],
        hard: ['Pretending everything is fine', 'A carefree holiday'],
        test: 'Go with support in place. Chiron lines are useful when you have decided to look at something and painful when you are caught off guard, so the best test is a deliberate one with a clear way home.'
    },
    Lilith: {
        lede: 'Lilith here means the Moon’s mean apogee, the point where its orbit swings furthest from Earth. Astrologers read it as what will not be tamed, and its lines mark places where you stop asking permission.',
        short: 'A Lilith line marks where the mean lunar apogee was on the horizon or the meridian at your birth. Astrologers link those places with independence, refusal, raw attraction and whatever was pushed out of sight.',
        AC: 'On the rising line you are less willing to please. People notice a certain magnetism and a refusal to shrink. For anyone who has spent years being agreeable, it can be a relief; it will not make you easier company.',
        DC: 'The setting line brings magnetic, complicated attractions. Power between people is hard to ignore here: who wants what, who gives way. It is instructive and seldom restful.',
        MC: 'Overhead, Lilith gives a public role that breaks a rule. You become known for not fitting the mould of your field, which is an asset in some professions and a fight in others.',
        IC: 'Underfoot, the subject is what the family did not talk about. It is a place to reclaim something private, such as a part of your history or a way of living that was not allowed where you grew up.',
        good: ['Leaving a role built on pleasing others', 'Work that challenges a convention', 'Reclaiming independence after a controlling situation'],
        hard: ['Fitting in', 'Easy, uncomplicated relationships', 'Keeping the peace'],
        test: 'Watch what you stop apologising for. Lilith is a subtle point and not every astrologer uses it, so treat its lines as a secondary reading after the planets, and give more weight to the ones that sit close to where you actually live.'
    }
};
