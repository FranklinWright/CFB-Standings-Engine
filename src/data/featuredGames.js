// Featured broadcast games — manually curated
//
// gameDay:  true → ESPN College GameDay site game
// bigNoon:  true → FOX Big Noon Kickoff
// abcNight: true → ABC Saturday Night Football (7:30 PM ET)
// summary:  short paragraph shown on the game page
//
// To find a game's ID: check masterSchedule in src/data/teams.js
// or read the URL when viewing /game/ID

export const featuredGames = {

  // ── Week 1: Sep 5 ────────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: Clemson at #11 LSU (Baton Rouge)
  29: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay opened the 2026 season in Baton Rouge for a marquee primetime clash between Clemson and #11 LSU. Death Valley lived up to its name: the Tigers roared out of the gate with 17 first-quarter points and never let up, pouring in 51 points for one of the most dominant season-opening statements in recent memory. Clemson, despite managing an early field goal, was completely overwhelmed as LSU's offense operated in a different gear all night. The lopsided 51–10 final sent a clear message to the rest of the country — the SEC powerhouse was ready to make a serious run.`,
  },

  // FOX Big Noon: North Texas at #6 Indiana (Bloomington)
  53: {
    bigNoon: true,
    summary: `#6 Indiana brought the Big Noon Kickoff to Bloomington in their 2026 opener against North Texas, using the nationally televised stage to flex their Big Ten muscle. The Hoosiers built a comfortable lead through the first half and put the game away in emphatic fashion with a massive 21-point fourth quarter, cruising to a 52–16 final. North Texas showed some fight in the middle quarters — picking up 16 points across the second and third — but Indiana's firepower was simply too much. It was a confident season-opening performance for a Hoosiers squad with legitimate playoff aspirations.`,
  },

  // ── Week 2: Sep 12 ───────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: #1 Ohio State at #5 Texas (Austin)
  114: {
    gameDay: true,
    abcNight: true,
    summary: `The biggest game of the young season delivered an instant classic. #1 Ohio State arrived in Austin carrying all the swagger of a defending powerhouse, and for three quarters they looked every bit the part — building a 23–3 lead that had the Buckeyes seemingly in cruise control. Then came one of the greatest fourth-quarter comebacks in Texas Longhorns history. Sark's offense erupted for 21 unanswered points across three lightning-fast scoring drives, stunning the College GameDay crowd and the nation watching on ABC. The final score of 24–23 sent the Forty Acres into a frenzy and immediately reshuffled the entire College Football Playoff picture. Texas was no longer a contender — they were the standard.`,
  },

  // FOX Big Noon: #10 Oklahoma at #16 Michigan (Ann Arbor)
  111: {
    bigNoon: true,
    summary: `Two blue bloods collided under the Big Noon lights at the Big House in a battle that was tighter than either team expected. Michigan took an early 7-point lead and nursed it carefully throughout, leaning on their defense to stifle a #10 Oklahoma offense that never fully found its rhythm. The Sooners cut it to a one-score game late, but Michigan's relentless ground game chewed the clock and sealed a 17–10 victory. The win reaffirmed Michigan's status as a legitimate Big Ten contender while raising early questions about Oklahoma's ceiling under their new offensive system.`,
  },

  // ── Week 3: Sep 19 ───────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: #8 LSU at #9 Ole Miss (Oxford)
  191: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay rolled into The Grove for what turned out to be one of the wildest SEC showdowns of the season. #8 LSU and #9 Ole Miss traded blows in a game that swung momentum multiple times. Ole Miss raced out to a 24–7 lead after two quarters, then LSU mounted a furious third-quarter comeback to claw it back to 24–21. A late LSU field goal appeared to force overtime at 24–24 — but Ole Miss had other ideas, responding with an 8-point drive featuring a touchdown and a two-point conversion to steal a 32–24 victory. The Rebels left Oxford ranked higher than they entered, with a statement win over a top-10 opponent on national television.`,
  },

  // FOX Big Noon: Kent State at #1 Ohio State (Columbus)
  225: {
    bigNoon: true,
    summary: `Coming off their soul-crushing loss to Texas the week prior, #1 Ohio State used Kent State as a punching bag in the most clinical way possible. The Buckeyes scored 21 first-quarter points before most viewers had finished their morning coffee and rolled to a 59–3 destruction that was really never in doubt at any point. Ohio State's defense allowed just a single late field goal, a reminder that despite the heartbreak in Austin, this was still one of the most talented rosters in the country. A necessary catharsis heading into conference play.`,
  },

  // ── Week 4: Sep 26 ───────────────────────────────────────────────────────
  // ESPN GameDay: #1 Texas at #15 Tennessee (Knoxville)
  271: {
    gameDay: true,
    summary: `College GameDay made the trip to Neyland Stadium for a true test of #1 Texas's mettle. Tennessee's raucous crowd rattled the Longhorns early, but Texas's defense kept the Vols at arm's length all afternoon. The game was tight throughout — both teams exchanged scores in the first half and again in the fourth quarter — but Texas's defense made just enough plays down the stretch to escape with a hard-fought 20–17 win. It wasn't always pretty, but winning on the road in that environment against a top-15 opponent is the mark of a championship-caliber team. Texas's grip on #1 remained firm heading into October.`,
  },

  // FOX Big Noon: Illinois at #6 Ohio State (Columbus)
  293: {
    bigNoon: true,
    summary: `The Big Noon Kickoff came to Columbus as #6 Ohio State — on a mission to prove the Texas loss was an aberration — put on a show against Illinois. The Buckeyes scored 14 in each of the first two quarters to build a commanding lead, then closed things out with another 14-spot in the fourth for a 42–19 final. Illinois showed surprising life, putting up 19 points and keeping it interesting at moments, but Ohio State's talent advantage ultimately won out. It was the kind of dominating bounce-back performance the Buckeyes needed to remind the nation they remained firmly in the playoff conversation.`,
  },

  // ABC Saturday Night: #9 Texas A&M at #7 LSU (Baton Rouge)
  269: {
    abcNight: true,
    summary: `Death Valley turned into a nightmare for #9 Texas A&M under the Saturday night lights on ABC. #7 LSU delivered their most complete performance of the season, especially in a third quarter where they outscored the Aggies 21–0 to blow the game wide open. Texas A&M, who entered with legitimate SEC title hopes, was held to just two field goals the entire night — a stunning offensive collapse against an LSU defense operating at an elite level. The 35–6 final was a statement win that vaulted LSU into the top tier of the SEC and left A&M searching for answers heading into the meat of conference play.`,
  },

  // ── Week 5: Oct 3 ────────────────────────────────────────────────────────
  // ABC Night: #3 Notre Dame at North Carolina (Chapel Hill)
  355: {
    abcNight: true,
    summary: `Under the Saturday night lights on ABC, #3 Notre Dame traveled to Chapel Hill for a battle that North Carolina hoped would be their program-defining moment — and for long stretches they nearly delivered. The Fighting Irish found themselves in a real fight, with the Tar Heels matching them score for score through the first three quarters. But Notre Dame's depth and composure showed when it mattered most, with a 10-point fourth quarter sealing a 37–26 road win. The victory kept the Fighting Irish locked in at #3 in the AP poll and sent a clear message: this Notre Dame squad has the tools to make a deep playoff run. For North Carolina, a valiant effort on the biggest national stage of their season.`,
  },

  // ESPN GameDay + FOX Big Noon: #7 Ohio State at #14 Iowa (Iowa City)
  360: {
    gameDay: true,
    bigNoon: true,
    summary: `College GameDay and the Big Noon Kickoff both landed in Iowa City for one of the most anticipated Big Ten matchups of the young season, as #14 Iowa welcomed #7 Ohio State to Kinnick Stadium. The Hawkeyes gave the hostile crowd early reasons to believe, but Ohio State's offense was too much — scoring 10 in the first quarter to set the tone before their defense completely strangled Iowa's offense for two and a half quarters. Iowa went scoreless in both the second and third quarters as the Buckeyes methodically extended the lead. The 31–14 final was a convincing statement from an Ohio State team that has steadily rebuilt its national standing since the Week 2 loss to Texas.`,
  },

  // ABC Saturday Night: #6 Miami at Clemson (Clemson, SC)
  354: {
    abcNight: true,
    summary: `#6 Miami rolled into Death Valley and completely took it over under the Saturday night lights, delivering one of the most dominant performances of the week 5 slate. The Hurricanes were clinical in the first three quarters before exploding for 17 fourth-quarter points to turn a manageable game into a 41–13 blowout. Clemson, who had entered with some momentum, managed only two field goals through three quarters as Miami's defense suffocated their offense. The performance sent Miami skyrocketing up the national rankings and made a loud statement about their ACC title ambitions. Death Valley rarely looks this quiet.`,
  },

  // UPSET of the week: Michigan at Minnesota
  361: {
    summary: `In the biggest upset of Week 5, Minnesota stunned Michigan 20–14 in a game that completely flipped on its head in the second half. The Wolverines grabbed a commanding 14–7 halftime lead after a dominant second quarter, seemingly in full control. Then Minnesota's defense turned into a wall. Michigan went scoreless in both the third and fourth quarters — not a single point — while the Gophers chipped away with a third-quarter field goal and then a 10-point fourth quarter to steal the victory. The upset sent shockwaves through the Big Ten standings and raised serious questions about Michigan's path forward in the conference race.`,
  },

  // ── Week 6: Oct 10 ───────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: #2 Georgia at #6 Alabama (Tuscaloosa)
  400: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay descended on Tuscaloosa for one of the premier matchups in college football — #2 Georgia traveling to face #6 Alabama in Bryant-Denny Stadium. Alabama came out firing, dominating the second quarter with 14 points to take a 14–10 halftime lead and silence the doubters who thought Georgia's defense was elite. But the Bulldogs responded with exactly the kind of composure that defines championship-caliber programs — grinding out two second-half scoring drives while their defense completely shut down Alabama over the final two quarters, holding them scoreless after the half. Georgia's 20–17 road win over Alabama was statement enough: they are the new number one team in the country and the clear frontrunner for the College Football Playoff.`,
  },

  // FOX Big Noon: #1 Texas at Oklahoma (Norman)
  405: {
    bigNoon: true,
    summary: `The biggest story of the college football season dropped on a Saturday morning in Norman. #1 Texas strutted into Owen Field as heavy favorites, and for a half it showed — the Longhorns built a 17–7 halftime lead and looked every bit like the nation's top team. Then Oklahoma flipped a switch. The Sooners held Texas scoreless in the third quarter, chipped away, and then absolutely exploded for 17 fourth-quarter points compared to Texas's 7. With the final seconds ticking down, Oklahoma completed the 27–24 comeback upset over the top-ranked team in the country. The loss immediately vaporized Texas's #1 ranking and blew the College Football Playoff race wide open. For Sooner Nation, it was the biggest win of the season.`,
  },

  // UPSET: #10 LSU at Kentucky (OT)
  403: {
    summary: `Kentucky pulled off one of the most dramatic upsets of the season in overtime, stunning #10 LSU 35–34 in a game that had absolutely everything. The teams were locked at 27–27 through four quarters after Kentucky's defense stopped an LSU scoring drive late. In overtime, Kentucky delivered the knockout punch — a touchdown followed by a gutsy two-point conversion to take the 35–34 lead. LSU answered with a touchdown of their own but couldn't match the conversion, and the Wildcats held on to complete the stunning victory. The loss was devastating for LSU's playoff hopes and announced Kentucky as a genuine SEC contender.`,
  },

  // UPSET: South Carolina at #16 Florida
  402: {
    summary: `South Carolina delivered one of the more convincing upsets of the week, going into The Swamp and dismantling #16 Florida 38–19 with a performance that was never really in doubt. The Gamecocks scored in every quarter and were particularly dominant in the third, outscoring Florida 14–3 to put the game out of reach. Florida's offense, which had shown promise in previous weeks, was completely neutralized. The lopsided final was a stunning result for a Florida program that had playoff aspirations, and a massive statement for South Carolina heading into the SEC gauntlet.`,
  },

  // UPSET: #21 UCLA at #13 Oregon
  423: {
    summary: `In a tight, defensive battle in Eugene, #21 UCLA pulled off a narrow 17–15 upset over #13 Oregon that will have massive Big Ten implications. The Bruins built a 10–6 lead at halftime and then weathered a late Oregon push that cut the deficit to two. UCLA's defense made the stops it needed to down the stretch, preserving the two-point victory. Oregon, who had the conference's best record heading in, now faces an uphill battle for a spot in the Big Ten Championship Game. For UCLA, the road win over a top-15 opponent was a resume-defining result.`,
  },

  // ── Week 8: Oct 17 ───────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: #4 Ohio State at #5 Indiana (Bloomington)
  481: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay rolled into Bloomington for one of the biggest Big Ten showdowns of the decade — #4 Ohio State taking on unbeaten #5 Indiana in front of the loudest Memorial Stadium crowd in program history, with the game broadcast on ABC's Saturday Night Football. The Hoosiers gave everything they had in front of a delirious home crowd, and for most of the night it looked like it might be enough. Ohio State led by six going into the fourth quarter but Indiana found another gear, scoring 8 points including a gutsy two-point conversion to close within four. The Buckeyes' defense made the stop it needed to preserve a 19–15 victory. It was as tight as the scoreline suggests, but Ohio State left Bloomington with the win and their playoff case fully intact. For Indiana, a narrow loss to the fourth-ranked team in the country does nothing to dent their standing.`,
  },

  // FOX Big Noon: #2 Notre Dame at #8 BYU (Provo, UT)
  465: {
    bigNoon: true,
    summary: `The FOX Big Noon Kickoff delivered one of the signature upsets of the 2026 college football season as #8 BYU knocked off #2 Notre Dame 28–24 in a raucous LaVell Edwards Stadium. The Cougars were electric in the first half, exploding for 14 second-quarter points to build a commanding 21–10 halftime lead. Notre Dame refused to go quietly — chipping away through the third quarter and mounting a furious fourth-quarter push to get within four points in the final minutes. But BYU's offense answered with a scoring drive of their own, and their defense held firm to seal the 28–24 victory. The loss punched a serious hole in Notre Dame's College Football Playoff case and sent BYU — who now sit at #2 in the country — rocketing into the national conversation as a legitimate contender.`,
  },

  // UPSET OF THE YEAR: Auburn at #1 Georgia (Athens)
  457: {
    summary: `In the most stunning result of the 2026 college football season, unranked Auburn traveled to Athens and toppled #1 Georgia 27–24 in a game that will be talked about for years. Georgia burst out of the gate with 14 first-quarter points and looked every bit the nation's top team. Then Auburn completely seized control — outscoring the Bulldogs 17–0 across the second and third quarters to build a 24–14 lead heading into the fourth. Georgia mounted one final push, scoring 10 points in the closing period to claw back to within three, but Auburn delivered a clutch field goal to seal the 27–24 victory. The loss shattered Georgia's #1 ranking and blew the College Football Playoff picture wide open. Miami, idle this weekend, inherits the top spot. For Auburn, it was the most electric win the program has produced in over a decade.`,
  },

  // DOMINANT RESULT: #6 Alabama at #14 Tennessee (Knoxville)
  461: {
    summary: `Neyland Stadium erupted as #14 Tennessee delivered a performance for the ages, shutting down #6 Alabama completely in the second half to win 26–10. Alabama actually clawed back from a 9–0 deficit to lead 10–9 at halftime, silencing the crowd momentarily. What followed was one of the most dominant 30 minutes of football the SEC had seen all season. Tennessee outscored Alabama 17–0 over the final two quarters — holding the Crimson Tide completely off the scoreboard — while playing clean, efficient offense to seal a convincing victory. The shutout second half sent Neyland into pandemonium and launched the Vols to #11 in the new AP Poll. For Alabama, the scoreless second half raised serious questions heading into the back half of the season.`,
  },

  // UPSET: Florida at #7 Texas (Austin)
  462: {
    summary: `Unranked Florida made the trip to Austin and stunned #7 Texas 27–24 in a result that completed one of the wildest upset Saturdays in recent memory. Texas looked every bit the ranked powerhouse early, building a 17–10 halftime lead. Then Florida's defense found another gear — holding Texas scoreless in the third quarter while the Gators tied it at 17. The final quarter was a see-saw battle, with Florida scoring a go-ahead touchdown while Texas could only manage a field goal in response. The upset sent Florida jumping into the AP Poll at #20 and knocked Texas from #7 all the way down to #19. It was the second time this season Texas had been beaten in Austin, putting the Longhorns in serious must-win territory for the rest of the year.`,
  },

  // ── Week 9: Oct 24 ───────────────────────────────────────────────────────
  // Note: week 9 featured game entries appear below this section header
  // ESPN GameDay + ABC Night: #6 Indiana at Michigan (Ann Arbor)
  541: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay descended on Ann Arbor for a loaded Big Ten showdown as #6 Indiana took on Michigan in the Big House on ABC's Saturday Night Football. What followed was one of the most defensive, tension-filled games of the season. Indiana grabbed an early 6–0 lead through two quarters and seemed in control — until Michigan's defense stiffened and scratched back to tie it 6–6 with a fourth-quarter field goal. The game went to overtime scoreless after regulation. Indiana's offense finally broke through in the extra session, punching in a touchdown while their defense stonewalled Michigan for the 13–6 victory. Winning on the road at Michigan in overtime was exactly the kind of résumé-building result that keeps Indiana in serious College Football Playoff contention — and launched them to #4 in the new AP Poll.`,
  },

  // FOX Big Noon: #2 BYU at UCF (Orlando, FL)
  529: {
    bigNoon: true,
    summary: `The FOX Big Noon Kickoff brought #2 BYU to Orlando for what looked like a road showcase — and turned into one of the most stunning upsets of the 2026 season. BYU grabbed an early 7–0 lead but UCF's offense erupted for 17 second-quarter points to flip the script and take a 17–14 halftime lead. The teams traded blows through the third quarter and into the fourth, with BYU scratching back to tie it at 24 and force overtime. In OT, UCF was clinical — outscoring the Cougars 15–7 to complete the 39–31 comeback victory. BYU tumbles from #2 all the way to #8 in the aftermath. For UCF, it stands as the biggest win in program history and sent shockwaves through the Big 12 and the College Football Playoff picture.`,
  },

  // DOMINANT: Pitt at #1 Miami (Miami Gardens, FL)
  537: {
    summary: `#1 Miami made a statement on their home turf, dismantling Pitt 52–23 in a performance that left no doubt about their status as the nation's best team. The Hurricanes were methodical and relentless — jumping out 10–0, exploding for 21 second-quarter points, and adding 14 more in the third to put the game completely out of reach. Pitt was never able to establish any kind of rhythm against Miami's defense, and the 29-point final margin was an accurate reflection of the gap between the two teams. Miami maintains their iron grip on #1 and the inside track to the ACC Championship Game.`,
  },

  // UPSET: #8 Texas Tech at Cincinnati
  534: {
    summary: `Cincinnati delivered one of the more convincing upsets of Week 9, dismantling #8 Texas Tech 37–24 in a game that was over by halftime. The Red Raiders took an early 6–3 lead, but Cincinnati responded with a 21-point second quarter to take a commanding 24–6 advantage at the break. Texas Tech clawed back with a respectable second half — outscoring the Bearcats 18–13 over the final two quarters — but could never close the deficit. The final 37–24 result sent Texas Tech tumbling from #8 to #13 and was a massive statement win for Cincinnati on their home turf.`,
  },

  // UPSET: #11 Tennessee at South Carolina (Columbia, SC)
  526: {
    summary: `South Carolina authored a dramatic comeback to upset #11 Tennessee 27–24 in a game that swung momentum multiple times. The Gamecocks jumped out fast with 14 first-quarter points, but Tennessee's offense erupted for 21 unanswered second-quarter points to seize a 21–17 halftime lead. A scoreless third quarter kept the Vols in control heading to the fourth — but South Carolina found a second wind, scoring 10 fourth-quarter points while holding Tennessee to just a field goal. The 27–24 final was Tennessee's second consecutive loss to an unranked opponent and sent them tumbling to #16. For South Carolina, a comeback victory over a top-15 team was exactly the kind of signature win that changes a program's trajectory.`,
  },

  // ── Week 10: Oct 31 ──────────────────────────────────────────────────────
  // ESPN GameDay: Minnesota at #4 Indiana (Bloomington, IN)
  595: {
    gameDay: true,
    summary: `College GameDay set up in Bloomington for the second time this season as #4 Indiana hosted Minnesota — and the Hoosiers delivered another overtime thriller for the nation watching. Indiana jumped out to a 7–3 first-quarter lead, but the Gophers' defense seized control through the second quarter to take a 10–7 halftime advantage. A scoreless third quarter from both offenses gave way to a tense fourth, with each team trading 6-point drives to knot it at 16 and force overtime. In OT, Indiana was resolute — scoring a touchdown while their defense stuffed Minnesota completely to win 23–16. It was another signature clutch performance from the Hoosiers, who seem to relish the biggest stages. Indiana's playoff résumé grows more impressive by the week.`,
  },

  // ABC Night: #2 Ohio State at USC (Los Angeles, CA)
  603: {
    abcNight: true,
    summary: `In one of the biggest upsets of the 2026 college football season, USC dismantled #2 Ohio State 30–18 in the LA Coliseum under the Saturday night lights on ABC — and it was never as close as the final score suggests. The Trojans came out on fire, racing to a 14–3 first-quarter lead that set the tone for the entire game. Ohio State closed the gap to 20–9 at halftime but couldn't slow USC's momentum. The third quarter was all Trojans — USC scored 7 while holding the Buckeyes completely scoreless to push the lead to 27–9. Ohio State salvaged some pride with 9 fourth-quarter points, but USC added a field goal to close out the 30–18 statement win. Ohio State tumbles from #2 to #11 — their path to the College Football Playoff just got considerably more complicated.`,
  },

  // FOX Big Noon: Florida at #3 Georgia (Atlanta, GA — neutral site)
  578: {
    bigNoon: true,
    summary: `Georgia turned the World's Largest Outdoor Cocktail Party into a beatdown, crushing Florida 27–8 in Atlanta in one of the most lopsided editions of the rivalry in recent memory. The Bulldogs were methodical from the opening series — scoring in each of their first two possessions and then absolutely pouring it on with 17 second-quarter points to build an insurmountable 24–0 halftime lead. Florida's offense was completely neutralized through three quarters, with the Gators not putting points on the board until garbage time in the fourth. The dominant performance vaulted Georgia to #2 in the new poll and was exactly the statement win the Bulldogs needed after their early stumble against Auburn.`,
  },

  // NAIL-BITER: #1 Miami at UNC (Chapel Hill, NC)
  592: {
    summary: `#1 Miami was tested for four quarters at Chapel Hill, holding off a relentless UNC squad 38–35 in a road shootout that went down to the wire. The Hurricanes led throughout — taking a 7–0 first-quarter advantage before UNC erupted for 14 second-quarter points to claw back to 14–17 at the half. The third quarter remained tight, with Miami extending the cushion to 24–21, but the fourth turned into an all-out scoring war. Both teams exchanged touchdown drives in a frantic closing stretch that saw 28 combined fourth-quarter points, with Miami maintaining their slim three-point lead to escape 38–35. UNC had every chance to knock off the nation's top team on their home turf and came painfully close. Miami stays #1 — but questions about their defense on the road will follow them into the stretch run.`,
  },

  // ── Week 11: Nov 7 ───────────────────────────────────────────────────────
  // ESPN GameDay + ABC Night: #11 Notre Dame at #1 Miami (Miami Gardens, FL — Hard Rock Stadium)
  653: {
    gameDay: true,
    abcNight: true,
    summary: `College GameDay descended on Miami in what shaped up as the game of the year — #11 Notre Dame against #1 Miami — and the Fighting Irish delivered one of the defining results of the 2026 college football season. Notre Dame jumped out to a 3–0 first-quarter lead, then blew the game wide open in the second quarter with 14 unanswered points to build a commanding 17–3 halftime advantage. Miami's offense finally came alive in the third quarter, erupting for 14 points to cut the deficit to 24–17 and bring the Hard Rock Stadium crowd roaring back to life. But Notre Dame answered with another touchdown drive in the fourth to put it away 31–24. The upset shatters Miami's #1 ranking — the Hurricanes tumble from the top spot to #5 in the aftermath — and vaults Notre Dame into serious College Football Playoff contention at #3. It was the finest road performance Notre Dame has delivered all season, and one of the signature wins in the program's recent history.`,
  },

  // FOX Big Noon: #10 Ole Miss at #2 Georgia (Athens, GA)
  639: {
    bigNoon: true,
    summary: `#2 Georgia delivered a devastating statement to the College Football Playoff committee, dismantling #10 Ole Miss 42–7 in Athens in one of the most commanding wins of the 2026 season. The Bulldogs were absolutely relentless from the opening snap — scoring touchdowns on consecutive drives to lead 14–0 after the first quarter, then adding another 14 points in the second to build an astonishing 28–0 halftime lead. The second half was academic — Georgia added 7 more in each of the third and fourth quarters while holding Ole Miss completely scoreless until garbage time. The 35-point final margin was the punctuation mark Georgia needed after the heartbreaking loss to Auburn earlier in the season. With Miami falling to Notre Dame on the same day, Georgia's path to #1 is now clear — and the Dawgs have made their case in the most convincing fashion possible.`,
  },

  // RIVALRY: #9 BYU at #3 Utah (Salt Lake City, UT)
  644: {
    summary: `The Holy War lived up to every expectation as #3 Utah and #9 BYU met in a rivalry game that swung dramatically before the Utes prevailed 28–20. Utah jumped out to a commanding 14–3 first-quarter lead, but BYU's offense erupted for 17 second-quarter points to flip the script entirely — taking a 20–14 halftime lead and silencing the Utah faithful. What followed was an extraordinary defensive performance by the Utes: BYU was completely shut out over the final two quarters, scoring zero points in the third and fourth. Meanwhile, Utah methodically scored 7 in each of those quarters to regain the lead and pull away. The 28–20 final masked just how close BYU came to pulling off a seismic upset — and Utah's second-half defensive performance was the story of one of the year's best rivalry games.`,
  },

  // UPSET: Tennessee at #6 Kentucky (Lexington, KY)
  643: {
    summary: `Tennessee turned a tense game into a rout, overwhelming #6 Kentucky 34–6 in a performance powered by one of the most dominant fourth quarters of the season. The Volunteers led 7–0 after the first quarter and 10–6 at halftime — close enough for the Kentucky crowd to still believe. The third quarter remained tight at 13–6 as both defenses traded stops. Then the fourth quarter happened: Tennessee's offense absolutely exploded for 21 unanswered points while the defense kept Kentucky completely off the board. The Wildcats went scoreless across the final 30 minutes as the Vols closed out a stunning 34–6 victory. Tennessee vaults from #16 to #9 in the new AP poll — Kentucky tumbles out of the top 10 entirely. The Vols are suddenly back in the SEC and playoff conversation.`,
  },

  // ── Week 12: Nov 14 ──────────────────────────────────────────────────────
  // FOX Big Noon: Missouri at #1 Georgia (Athens, GA)
  704: {
    bigNoon: true,
    summary: `FOX's Big Noon Kickoff came to Athens for the most anticipated matchup of Week 12 — #1 Georgia hosting #22 Missouri — and the Bulldogs left absolutely no doubt about who the best team in the country is. Georgia came out on fire with a 21-point first quarter, completely shutting out Missouri in the opening period while the offense found the end zone at will. The Bulldogs built a 31–7 halftime lead and never let Missouri breathe, cruising to a dominant 48–21 final. The Bulldogs put on a clinic from first snap to last: their defense limited Missouri to just seven combined points across three quarters before some garbage-time scoring made the final look marginally closer than it was. It was the kind of emphatic home performance that sends a message heard across the College Football Playoff landscape — #1 Georgia is in a class of their own.`,
  },

  // ESPN GameDay: #18 USC at #9 Indiana (Bloomington, IN)
  719: {
    gameDay: true,
    summary: `College GameDay rolled into Bloomington for the second time this season as #9 Indiana hosted #18 USC, and the Hoosiers delivered again on the biggest stage. After a tightly contested first half that saw the teams tied 10–10 at the break — Indiana leading 7–3 through one, USC clawing back for a 10–10 halftime — the Hoosiers found another gear in the second half. Indiana outscored USC 17–3 over the final two quarters, capped by a scoreless fourth quarter from the Trojans, to win a convincing 27–13 decision. USC entered with the credentials of a ranked program but couldn't generate anything after halftime. For Indiana, it's another marquee win that strengthens their College Football Playoff résumé and keeps them firmly in the national conversation with the regular season winding down.`,
  },

  // ABC Night: #6 Texas at #21 LSU (Baton Rouge, LA — Tiger Stadium)
  706: {
    abcNight: true,
    summary: `The ABC Saturday night showcase in Baton Rouge delivered an instant classic — #6 Texas escaped Death Valley with a heart-stopping 22–21 victory over #21 LSU in one of the most dramatic finishes of the entire 2026 season. LSU controlled much of the game, building a 21–13 advantage heading into the fourth quarter and looking every bit the part of a team ready to knock off a top-10 opponent. Then Texas summoned something special: the Longhorns scored 9 fourth-quarter points while holding LSU completely off the board to escape with the one-point win. The final 22–21 barely captures how close LSU came to pulling it off — their defense could not make the stop they needed in the final minutes. For Texas, surviving on the road in one of the nation's most hostile environments was exactly the kind of statement win that could define their entire season.`,
  },

  // NAIL-BITER: #2 Utah at Arizona (Tucson, AZ)
  702: {
    summary: `#2 Utah came within inches of a season-altering collapse in Tucson, as #23 Arizona pushed them to the absolute limit before the Utes escaped with a 40–39 thriller. Arizona jumped out to an early 7–0 lead, but Utah found their groove in the second quarter — erasing the deficit to take a 17–14 halftime advantage. The third quarter was all Wildcats: Arizona erupted for 14 unanswered points to take a stunning 28–24 lead heading to the fourth. What followed was a wild final frame — Utah's offense, playing with their backs against the wall, poured in 16 fourth-quarter points while Arizona responded with 11 of their own. The one-point Utah escape preserved their #2 ranking but raised real questions about their ability to survive the remaining schedule.`,
  },

  // DOMINANT: #13 Wake Forest at SMU (Dallas, TX)
  718: {
    summary: `#13 Wake Forest delivered one of the most staggering blowouts of the entire 2026 season, dismantling SMU 49–7 in Dallas in a game that was effectively over before halftime. Wake opened the scoring with 14 first-quarter points, then absolutely detonated for a stunning 28-point second quarter — building an absurd 42–0 halftime advantage. SMU had no answer for the Deacons at any point, their lone score not coming until garbage time in the third quarter. Wake's defense held the Mustangs completely scoreless through the first half while the offense operated in a different stratosphere. The 42-point margin at the break stopped the college football world on a Saturday afternoon and sent an unmistakable message: Wake Forest is a legitimate contender down the stretch.`,
  },

  // ── Week 13: Nov 21 ──────────────────────────────────────────────────────
  // ESPN GameDay: #4 UCLA at Michigan (Ann Arbor, MI — The Big House)
  789: {
    gameDay: true,
    summary: `College GameDay came to the Big House for one of the most explosive results of the entire 2026 season — #4 UCLA entered Ann Arbor and left with their playoff hopes in tatters after Michigan delivered a stunning 18–16 overtime victory. The two teams were inseparable all afternoon, playing to a 3–3 halftime draw before each scoring 7 in a tense fourth quarter to force overtime at 10–10. The extra period was a heart-stopper: UCLA scored 6 to seemingly take control, but Michigan answered with 8 — including the game-winner in a moment that sent the Big House into absolute pandemonium. For UCLA, dropping from #4 with a loss to an unranked Michigan squad is a catastrophic result that reshapes the entire College Football Playoff picture. For Michigan, it may be the biggest win of their season.`,
  },

  // FOX Big Noon: #1 Georgia at South Carolina (Columbia, SC)
  769: {
    bigNoon: true,
    summary: `FOX's Big Noon Kickoff sent #1 Georgia on the road to Columbia for a rivalry test against South Carolina, and the Bulldogs passed it in emphatic fashion — controlling the game from start to finish in a 34–6 road win that only reinforced their grip on the nation's top ranking. The teams traded early field goals to open the scoring, but Georgia gradually pulled away with 7 second-quarter points and then completely shut the Gamecocks out over the final two quarters. Georgia's offense found the end zone twice in the fourth quarter while their defense held South Carolina scoreless after halftime. The 28-point final margin told the full story: on the road against a motivated SEC opponent, the Bulldogs were never in real danger.`,
  },

  // ABC Night: #8 Indiana at Washington (Seattle, WA)
  796: {
    abcNight: true,
    summary: `The ABC Saturday night showcase in Seattle produced one of the year's most dramatic results — #8 Indiana battled Washington through four quarters and overtime before the Huskies escaped with a 27–24 overtime victory that ended Indiana's remarkable playoff run. Indiana roared out to a 14–0 first-quarter lead and carried a 17–14 advantage into the fourth quarter before Washington tied it with 10 fourth-quarter points to force overtime. In OT, Indiana could not find the end zone, and Washington drilled a field goal to close out the stunning result, 27–24. For Indiana, it was a devastating fall — entering the week at #8, the Hoosiers now face serious questions about their playoff viability. For Washington, an overtime win over a top-10 team at home is exactly the kind of statement victory a program remembers.`,
  },

  // NAIL-BITER: #2 Utah at TCU (Fort Worth, TX)
  779: {
    summary: `#2 Utah appeared to have cruise control in Fort Worth, building a 17–0 lead through three quarters, before TCU's offense suddenly came alive to make the second half a genuine scare. The Horned Frogs erupted for 14 third-quarter points to trim the deficit to three and had the energy of a stadium ready to witness something historic. Utah refused to yield — the Utes' offense completely took over in the fourth quarter, pouring in 21 unanswered points to put the game away 38–17. The final score looked comfortable, but the third-quarter comeback attempt reminded everyone that #2 Utah is not unbeatable. They survived the scare and head into rivalry week in firm control of their playoff destiny.`,
  },

  // UPSET: #14 Ohio State at Nebraska (Lincoln, NE)
  792: {
    summary: `Nebraska authored one of the biggest upsets of the 2026 season, stunning #14 Ohio State 31–28 in Lincoln in a game the Cornhuskers seized control of early and refused to let go. Nebraska struck for 7 in the first quarter and then exploded for 14 in the second to build a commanding 21–7 halftime lead. Ohio State mounted a steady comeback through the third and fourth quarters — scoring 7 in each frame to tie it at 21–21 — but Nebraska answered with 10 fourth-quarter points to put it away. The Buckeyes' final score of 7 in the fourth was not enough, and Nebraska held on for the 31–28 final. For Ohio State, an enormous road loss to an unranked program crushes whatever playoff hopes remained. Nebraska's win over a top-15 team is a signature moment for the program.`,
  },

  // ── Week 14: Rivalry Weekend (Nov 24–28) ─────────────────────────────────
  // THANKSGIVING: #3 Texas at Texas A&M (College Station, TX — Kyle Field)
  825: {
    summary: `#3 Texas controlled the Thanksgiving rivalry in College Station from start to finish, handing Texas A&M a 16–6 defeat in a game that was never really in doubt. The Longhorns drew first blood with a third-quarter field goal to take a 3–0 lead into halftime and kept building through the second half. Texas added 7 in the third quarter and 3 more in the fourth to put the game away 16–6 as the Aggie offense generated almost nothing through three quarters. For Texas, it was exactly the kind of focused Thanksgiving performance a top-5 program needs heading into rivalry week — systematic, disciplined, and never giving A&M any runway to build momentum. The Longhorns enter the final stretch of the regular season with their playoff credentials fully intact.`,
  },

  // ESPN GameDay: Auburn at #6 Alabama (Tuscaloosa, AL — Bryant-Denny Stadium)
  835: {
    gameDay: true,
    summary: `College GameDay was at Bryant-Denny Stadium for the Iron Bowl, and Auburn delivered one of the most dramatic results of the entire 2026 season — staging a stunning fourth-quarter comeback to knock off #6 Alabama 30–23. Auburn came out on fire, scoring 14 first-quarter points to silence the home crowd and shock the country. Alabama turned the game on its head with a ferocious 20-point second quarter, erasing the deficit and taking a 20–14 halftime lead. The Tide extended to 23–14 heading into the fourth quarter and looked every bit the part of a team ready to close out a rival. Then Auburn did something that will be replayed for years: the Tigers scored 9 unanswered fourth-quarter points — completely blanking Alabama in the final 15 minutes — to pull off the 30–23 Iron Bowl upset. For Alabama, the collapse on their home field against an unranked Auburn squad is as devastating as it gets. For Auburn, this is the win that defines their season.`,
  },

  // DOMINANT: Georgia Tech at #1 Georgia (Athens, GA — Sanford Stadium)
  837: {
    summary: `#1 Georgia turned the Clean Old-Fashioned Hate into one of the most lopsided rivalry performances in college football history, dismantling Georgia Tech 63–0 in a shutout so complete it barely seemed real. The Bulldogs came out with overwhelming force — scoring 14 in the opening quarter, then absolutely detonating for 21 more in the second to build a stunning 35–0 halftime lead. Georgia Tech's offense was completely paralyzed from the first snap: not a single point in the first half, and not a single point all game. Georgia added 14 in the third and another 14 in the fourth, putting on a clinic from whistle to whistle. The 63-point final stands as a statement about where Georgia is relative to the rest of the country — and a shutout of this magnitude against a conference rival will only cement their hold on the #1 ranking as the College Football Playoff approaches.`,
  },

  // FOX Big Noon: Michigan at #21 Ohio State (Columbus, OH — Ohio Stadium)
  860: {
    bigNoon: true,
    summary: `FOX's Big Noon Kickoff brought The Game to Columbus, and Ohio State delivered one of the most historically dominant performances in the rivalry's storied history — shutting out Michigan 45–0 in a complete demolition that left no doubt about the gap between these programs in 2026. The Buckeyes scored in every quarter — 7 in the first, 14 in the second to build a commanding 21–0 halftime lead, then 10 in the third and 14 more in the fourth to reach the final 45–0. Michigan never found a path to the end zone. Not in the first half. Not after halftime. Not in the fourth quarter. A complete shutout in The Game, in the Shoe, with the country watching. For Ohio State, it was the kind of statement rivalry performance that energizes an entire program heading into the postseason. For Michigan, the shutout in one of college football's most storied matchups will sting long after the final whistle.`,
  },

  // ABC Night: #15 USC at #9 UCLA (Pasadena, CA — Rose Bowl)
  863: {
    abcNight: true,
    summary: `The ABC Saturday night showcase delivered a Crosstown Classic blowout — #15 USC dismantled #9 UCLA 45–10 at the Rose Bowl in a performance that was never close from the opening snap. USC came out like a team with something to prove, scoring 14 first-quarter points before halftime struck with the Trojans already up 28–3 — four touchdowns to a single field goal from the home side. UCLA simply had no answers: their offense managed only a first-quarter field goal through three quarters, unable to generate anything against USC's defense. The Trojans added 7 more in the third and 10 in the fourth to reach the 45–10 final, with UCLA's lone touchdown coming on a garbage-time drive. For USC, the dominant rivalry win over a top-10 UCLA squad is the signature performance of their season. For the Bruins, losing by 35 to a crosstown rival after entering as the higher-ranked team is a stunning collapse with playoff implications.`,
  },
};
