import { useState } from 'react';
import './TrueFocus.css';

/**
 * TrueFocus — word-by-word focus / blur reveal.
 * Auto mode: words cycle focus on a staggered CSS animation.
 * Manual mode: hover a word to focus it (others stay blurred).
 *
 * The whole block rises into view via the parent .about__focus.reveal
 * (block-level translateY). Words themselves no longer rise individually —
 * the user wanted the area to shift up as one, not word-by-word.
 */
export default function TrueFocus({
  sentence = 'True Focus',
  manualMode = false,
  blurAmount = 4,
  borderColor = '#c8472f',
  animationDuration = 3,
  pauseTime = 1,
}) {
  const words = sentence.split(' ');
  const [currentIndex, setCurrentIndex] = useState(null);
  const [lastSelectedIndex, setLastSelectedIndex] = useState(null);

  const handleMouseEnter = (index) => {
    if (manualMode) {
      setCurrentIndex(index);
      setLastSelectedIndex(index);
    }
  };

  return (
    <div className={`true-focus-wrapper${manualMode ? ' is-manual' : ''}`}>
      {words.map((word, index) => {
        const isActive = manualMode && currentIndex === index;
        const isBlurred =
          (manualMode && currentIndex !== null && currentIndex !== index) ||
          (!manualMode && lastSelectedIndex !== null && lastSelectedIndex !== index);

        const style = {
          '--border-color': borderColor,
          '--blur': `${blurAmount}px`,
          animationDuration: `${animationDuration}s`,
          animationDelay: manualMode ? '0s' : `${index * (animationDuration / Math.max(words.length, 1))}s`,
        };
        if (manualMode) {
          style.filter = isBlurred ? `blur(${blurAmount}px)` : 'blur(0px)';
          style.animation = 'none';
          style.borderColor = borderColor;
        }

        return (
          <span
            key={index}
            className={`true-focus-word${isActive ? ' active' : ''}${isBlurred ? ' blurred' : ''}`}
            style={style}
            onMouseEnter={() => handleMouseEnter(index)}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}
