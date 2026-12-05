'use client';

import { motion } from 'framer-motion';
import { useReducedMotionSafe } from '../story/hooks';
import { profile } from '@/lib/profile';

/** Stepped easing: the print head advances in jumps, not glides. */
const lineFeed = (t: number) => Math.floor(t * 4) / 4;

/** "$ cat SKILLS.md" compact four-column skill index. */
export function SkillsGrid() {
  const reduce = useReducedMotionSafe();
  return (
    <div className="nx-sk">
      <h3 className="nx-sk__title">
        <span aria-hidden="true">$ </span>cat SKILLS.md
      </h3>
      <ul className="nx-sk__grid">
        {profile.skills.map((g, i) => (
          <motion.li
            key={g.group}
            className="nx-sk__col"
            initial={reduce ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.4, delay: i * 0.07, ease: lineFeed }}
          >
            <h4 className="nx-sk__group">{g.group}</h4>
            <ul className="nx-sk__items nx-bars">
              {g.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
