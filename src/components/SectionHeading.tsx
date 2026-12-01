import styles from "./SectionHeading.module.css";
import { Reveal } from "./Reveal";

interface Props {
  kicker: string;
  title: string;
  intro?: string;
}

export function SectionHeading({ kicker, title, intro }: Props) {
  return (
    <Reveal className={styles.heading}>
      <div className="eyebrow">{kicker}</div>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </Reveal>
  );
}
