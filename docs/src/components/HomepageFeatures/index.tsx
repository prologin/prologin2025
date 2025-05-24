import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';
import React from 'react';

type FeatureItem = {
  title: string;
  Img: string;
  description: ReactNode;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Livret de finale',
    Img: require('@site/static/img/loutre_serv1.png').default,
    description: (
      <>
        Tu l'as lu ? Relis le
      </>
    ),
  },
  {
    title: 'Documentation jeu',
    Img: require('@site/static/img/loutre_serv2.png').default,
    description: (
      <>
        Documentation sur stechec2 et les outils du jeu de finale.
      </>
    ),
  },
  {
    title: 'Poste de travail',
    Img: require('@site/static/img/loutre_serv3.png').default,
    description: (
      <>
        Ouais euh NixOS haha
      </>
    ),
  },
];

function Feature({title, Img, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <img src={Img} className={styles.featureImg} alt={title} role="img" />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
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
