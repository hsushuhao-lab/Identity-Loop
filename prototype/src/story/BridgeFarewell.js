// What is said when the player goes after him on the bridge (docs/narrative-v3/shared.md 6.7).
// He may be followed: he stops for it, answers one question, and leaves by the door at the
// end of the bridge. Nothing here says who he is; that is kept for the door of B2.
const say=(speaker,...texts)=>texts.map(text=>({speaker,text}));
const me=(...texts)=>say('內心',...texts),he=(...texts)=>say('他',...texts);

export const FAREWELL=Object.freeze({
  door:'橋頭的門開了，又關上。這次我看著他走出去。',
  after:he('「回去把名字簽好。」'),
  rounds:Object.freeze({
    1:{open:[...me('我追到他身後三步。他停了，沒有回頭。刀尖點在地縫上。'),...he('「你追我做什麼。」')],
      body:'刀上黏著一點塑膠屑，是我名牌上的。',
      options:[
        {text:'「把我的名字還我。」',then:[...he('「不在我這裡。我也在找。」'),...me('他把刀翻過來讓我看。塑膠屑有兩種顏色。一種是剛才的，一種已經發黃。')]},
        {text:'「你到底要刮掉誰？」',then:[...he('「我只刮值班醫師。」'),...me('他說完，低頭看了一眼自己的胸口。')]}],
      note:'天橋上追到他。他說我的名字不在他那裡，他也在找。刀上有兩種顏色的塑膠屑，一種已經發黃。'},
    2:{open:[...me('我又追上去。他像是知道，走到同一道地縫才停。'),...he('「你又追。」')],
      body:'他站的位置，跟我記得的一樣。',
      options:[
        {text:'「上次是什麼時候？」',then:[...he('「比你記得的早。」'),...me('他的鞋尖對著地縫，對得很準。他數過。')]},
        {text:'「你要去哪裡？」',then:[...he('「簽到。每天都要簽。」'),...me('他的步子跟我一樣大。連停下來的樣子也一樣。')]}],
      note:'天橋上又追到他。他停在同一道地縫。他說，上次比我記得的早。'},
    3:{open:[...me('他沒有停，只是走慢了，等我跟上。'),...he('「省點力氣。你還要簽名。」')],
      body:'我們並排走了幾步。玻璃裡是兩件一樣的白袍。',
      options:[
        {text:'「這次我會簽對。」',then:[...he('「我每次也都這樣講。」'),...me('他沒有笑我。')]},
        {text:'「不要再刮了。」',then:[...he('「那你就寫一個刮不掉的。」'),...me('我摸了一下名牌。刮痕是溫的。')]}],
      note:'天橋上，他放慢腳步等我。他說：「那你就寫一個刮不掉的。」'},
    4:{open:[...me('他自己停下來，轉過身。口罩上沿有一圈汗。'),...he('「四個名字我都刮過了。」')],
      body:'他的名牌刮得只剩底板。跟我手上這張一樣。',
      options:[
        {text:'「那你是誰？」',then:[...he('「你簽了，我就知道。」'),...me('他說得很慢，像第一次念這句話。')]},
        {text:'「今晚到此為止。」',then:[...he('「每一晚都到此為止。」'),...me('他把刀換到左手，讓出靠門的那一邊。')]}],
      note:'天橋上，他自己停下來。他說四個名字都刮過了，要等我簽了，他才知道自己是誰。'}
  })
});
export const farewellFor=round=>FAREWELL.rounds[round]||null;
