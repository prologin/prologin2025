import type { ReactNode } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';
import React from 'react';

type FeatureItem = {
  title: string;
  Img: string;
  description: string;
  link: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Informations pratiques',
    Img: require('@site/static/img/loutre_serv3.png').default,
    description: "Règlement, FAQ, liens utiles...",
    link: "/docs/home/intro",
  },
  {
    title: 'Poste de travail',
    Img: require('@site/static/img/loutre_serv1.png').default,
    description: "Tous les outils pour utiliser votre environnement",
    link: "/docs/env/salles_machines",
  },
  {
    title: 'Jeu de finale',
    Img: require('@site/static/img/loutre_serv2.png').default,
    description: "Documentation sur stechec2 et le jeu de finale.",
    link: "/docs/game/intro",
  },
];

function Feature({ title, Img, description, link }: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <img src={Img} className={styles.featureImg} alt={title} role="img" />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p><>{description}</></p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to={link}>
            Documentation
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
