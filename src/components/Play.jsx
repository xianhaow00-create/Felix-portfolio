import { MeteorBoard } from './MeteorBoard.jsx';
import {
  TravelIcon,
  ReadingIcon,
  BadmintonIcon,
  MysticIcon,
} from './MosaicIcons.jsx';
import './Play.css';

// Hobbies — the four corners of Felix off-duty. Each card pairs a
// cartoon-mosaic illustration with a short caption. Below sits the
// interactive MeteorBoard (meteors on a dark blackboard).
const HOBBIES = [
  {
    id: 'travel',
    name: '旅游',
    en: 'Travel',
    line: '把地图收进记忆。',
    Icon: TravelIcon,
  },
  {
    id: 'reading',
    name: '阅读',
    en: 'Reading',
    line: '慢读，是另一种抵达。',
    Icon: ReadingIcon,
  },
  {
    id: 'badminton',
    name: '羽毛球',
    en: 'Badminton',
    line: '球拍挥出的呼吸感。',
    Icon: BadmintonIcon,
  },
  {
    id: 'mystic',
    name: '玄学',
    en: 'Mystic',
    line: '偶尔，也想信点什么。',
    Icon: MysticIcon,
  },
];

export function Play() {
  return (
    <section className="section section--alt hobbies" id="play" aria-label="Hobbies">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">Hobbies</span>
            <h2 className="sec-head__title">
              兴趣爱好 <em>off duty.</em>
            </h2>
          </div>
        <p className="sec-head__note">
          工作之外的四个角落 —— 点一点地图、翻一翻书、悬一悬球拍、抽一张牌。
        </p>
        </div>

        <div className="hobbies__grid">
          {HOBBIES.map(({ id, name, en, line, Icon }) => (
            <article className="hobby reveal" key={id}>
              <div className="hobby__frame">
                <div className="hobby__art">
                  <Icon />
                </div>
              </div>
              <div className="hobby__caption">
                <h3 className="hobby__name">
                  {name}
                  <span className="hobby__en"> · {en}</span>
                </h3>
                <p className="hobby__line">{line}</p>
              </div>
            </article>
          ))}
        </div>

        <MeteorBoard />
      </div>
    </section>
  );
}
