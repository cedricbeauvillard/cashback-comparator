type CategoryEditorial = {intro: string; tip: string; question: string; answer: string};

// Content keyed by the existing CategoryV2.slug. Database metadata remains authoritative.
const content: Record<string, CategoryEditorial> = {
  "mode-vetements": {
    "intro": "Comparez le cashback des boutiques de mode pour vos achats de vêtements femme, homme ou enfant, de lingerie et de prêt-à-porter.",
    "tip": "Pendant les soldes, comparez le prix final du même article en tenant compte des frais de livraison et des éventuels retours. Certaines plateformes recalculent le cashback après un retour partiel.",
    "question": "Le cashback fonctionne-t-il pendant les soldes ?",
    "answer": "Parfois. Vérifiez si les articles remisés sont éligibles et si le code promotionnel que vous souhaitez utiliser est autorisé par la plateforme."
  },
  "chaussures-accessoires": {
    "intro": "Découvrez les offres de cashback pour vos achats de baskets, chaussures de ville, sacs, bijoux fantaisie et accessoires de mode.",
    "tip": "Vérifiez les frais de retour et les conditions propres aux marques avant de choisir une offre. Sur un achat de chaussures, une différence de prix peut être supérieure au remboursement proposé.",
    "question": "Peut-on obtenir du cashback sur des chaussures déjà remisées ?",
    "answer": "Cela dépend de la boutique et des exclusions de la plateforme. Consultez la fiche du marchand avant la commande."
  },
  "beaute-parfums": {
    "intro": "Comparez les offres de cashback des enseignes de beauté, parfumeries et boutiques de maquillage, de soins et de produits capillaires.",
    "tip": "Comparez le prix au millilitre ou au gramme, en particulier pour les parfums et coffrets. Vérifiez les exclusions de marques et les règles de cumul avec un bon d’achat.",
    "question": "Le cashback s’applique-t-il aux coffrets de parfum ?",
    "answer": "Cela dépend de l’offre ; certains coffrets, marques ou produits en promotion peuvent être exclus."
  },
  "sante-bien-etre": {
    "intro": "Retrouvez les enseignes de bien-être, d’hygiène et de soins référencées dans notre comparateur de cashback.",
    "tip": "Sur les produits d’hygiène achetés régulièrement, comparez les prix à l’unité et les frais de livraison. Vérifiez l’éligibilité de chaque produit plutôt que de supposer que tout le panier est remboursé.",
    "question": "Tous les produits d’une parapharmacie sont-ils éligibles ?",
    "answer": "Non, les exclusions varient selon le marchand et la plateforme. Consultez les conditions de l’offre pour le produit concerné."
  },
  "maison-decoration": {
    "intro": "Comparez le cashback des boutiques de mobilier, décoration, literie et équipement de la maison avant vos achats.",
    "tip": "Pour les meubles volumineux, intégrez les frais de transport, de montage et de retour au prix final. Un bon d’achat peut être utile si son plafond et son usage en magasin conviennent à votre projet.",
    "question": "Le cashback sur les meubles inclut-il la livraison ?",
    "answer": "Pas nécessairement : la base de calcul et les exclusions sont précisées dans les conditions de la plateforme."
  },
  "bricolage-jardin": {
    "intro": "Trouvez et comparez les offres des enseignes de bricolage, outillage, matériaux et jardinage référencées dans le comparateur.",
    "tip": "Pour des travaux comportant plusieurs achats, comparez les prix au détail et les formats de lot. Si vous privilégiez un retrait en magasin, regardez si le click and collect est éligible.",
    "question": "Un retrait en magasin donne-t-il droit au cashback ?",
    "answer": "Uniquement si la plateforme et le marchand le permettent ; vérifiez les modalités de commande et de paiement."
  },
  "high-tech-informatique": {
    "intro": "Comparez les offres de cashback sur les smartphones, ordinateurs, téléviseurs, composants et accessoires informatiques.",
    "tip": "Comparez les références exactes et les garanties, notamment sur les produits reconditionnés. Une offre peut exclure certaines marques ou générations de produits, même lorsqu’elles figurent sur le site du vendeur.",
    "question": "Les produits high-tech les plus récents sont-ils toujours éligibles ?",
    "answer": "Non. Certaines marques, nouveautés ou gammes peuvent être exclues ; vérifiez les conditions de l’offre."
  },
  "electromenager": {
    "intro": "Retrouvez les offres de cashback des enseignes de petit et gros électroménager : cuisine, entretien et équipement du foyer.",
    "tip": "Comparez le coût total avec la livraison et la reprise de l’ancien équipement. Vérifiez les conditions des opérations de remboursement constructeur avant de les associer à une offre.",
    "question": "Le cashback est-il cumulable avec une offre de remboursement constructeur ?",
    "answer": "Ce n’est pas garanti. Consultez les règles de chaque offre et conservez les justificatifs exigés."
  },
  "courses-alimentation": {
    "intro": "Comparez le cashback des supermarchés, services de courses en ligne et boutiques d’alimentation référencés.",
    "tip": "Pour les courses récurrentes, vérifiez les minima de panier, les frais de livraison et les exclusions. Un avantage réservé à une première commande n’a pas la même valeur qu’une offre valable à chaque achat.",
    "question": "Le cashback est-il valable pour toutes les commandes de courses ?",
    "answer": "Certaines offres sont limitées aux nouveaux clients, à des modes de livraison ou à des catégories de produits."
  },
  "voyages-vacances": {
    "intro": "Comparez les offres de cashback sur les réservations de voyages, hôtels, hébergements et autres prestations touristiques.",
    "tip": "Comparez les tarifs à conditions d’annulation identiques et repérez les frais payables sur place. La validation du cashback peut intervenir après le séjour plutôt qu’à la réservation.",
    "question": "Quand le cashback d’un voyage est-il validé ?",
    "answer": "Le délai dépend du marchand et de la plateforme. Pour certaines réservations, la validation intervient après la réalisation du séjour."
  },
  "auto-moto-mobilite": {
    "intro": "Découvrez les offres de cashback des enseignes d’accessoires automobiles, pièces, entretien et services de mobilité.",
    "tip": "Vérifiez la compatibilité des pièces avec votre véhicule avant la commande. Pour une réservation ou un service, comparez également les frais annexes et les exclusions.",
    "question": "Les pièces détachées et accessoires sont-ils tous éligibles ?",
    "answer": "Les conditions peuvent différer selon la référence, la marque et le mode de commande."
  },
  "sport-plein-air": {
    "intro": "Comparez les offres de cashback pour vos achats d’équipements sportifs, chaussures techniques, vêtements de sport et matériel de plein air.",
    "tip": "Pour une paire de chaussures ou un équipement technique, comparez la même référence, sa taille et les conditions de retour. Vérifiez les exclusions et le cumul éventuel avec les bons d’achat.",
    "question": "Peut-on utiliser un bon d’achat pour un équipement sportif en magasin ?",
    "answer": "Cela dépend de l’enseigne et des conditions du bon. Vérifiez les magasins participants et sa durée de validité."
  },
  "loisirs-culture-divertissement": {
    "intro": "Retrouvez les offres de cashback liées aux livres, jeux vidéo, sorties, spectacles et loisirs numériques.",
    "tip": "Pour les billets et abonnements, vérifiez les dates, les renouvellements éventuels et les frais de réservation. Les cartes dématérialisées ou précommandes peuvent faire l’objet de conditions spécifiques.",
    "question": "Le cashback fonctionne-t-il sur les billets et précommandes ?",
    "answer": "Cela varie selon la prestation et la plateforme ; la fiche de l’offre indique les exclusions connues."
  },
  "bebe-enfants-jouets": {
    "intro": "Comparez les offres de cashback sur les jouets, jeux éducatifs, articles de puériculture et équipements pour enfants.",
    "tip": "Avant Noël ou une rentrée scolaire, comparez le prix du panier complet et les délais de livraison. Pour les jouets, vérifiez aussi l’âge recommandé et les accessoires inclus.",
    "question": "Les jouets en promotion donnent-ils droit au cashback ?",
    "answer": "Parfois, sous réserve des exclusions de marques, des codes autorisés et des conditions de la plateforme."
  },
  "animalerie": {
    "intro": "Comparez les offres de cashback des animaleries pour vos achats de nourriture, litière, accessoires et équipements pour animaux.",
    "tip": "Pour l’alimentation et la litière, comparez le prix au kilo et les frais de livraison, notamment pour les gros sacs. Vérifiez si les achats récurrents et les programmes d’abonnement sont éligibles.",
    "question": "Le cashback est-il valable sur les livraisons récurrentes ?",
    "answer": "Certaines offres sont réservées à la première commande ou excluent les abonnements ; consultez les conditions."
  },
  "banque-assurance-finance": {
    "intro": "Retrouvez les offres référencées liées aux services bancaires, assurances et autres services financiers.",
    "tip": "Comparez le produit et ses frais indépendamment d’un avantage promotionnel. Vérifiez les critères d’éligibilité, les délais de validation et les engagements avant toute souscription.",
    "question": "Une prime affichée est-elle garantie après une souscription ?",
    "answer": "Non. Elle peut dépendre de conditions d’éligibilité, de validation du dossier ou d’autres obligations précisées dans l’offre."
  },
  "telecoms-energie-abonnements": {
    "intro": "Comparez les offres référencées sur les forfaits, accès internet, services d’énergie et abonnements.",
    "tip": "Regardez le coût sur toute la durée d’engagement, les frais de mise en service et le tarif après promotion. Le cashback ne doit pas masquer les coûts futurs.",
    "question": "Les anciens clients peuvent-ils bénéficier d’un cashback de souscription ?",
    "answer": "Certaines offres sont limitées aux nouvelles souscriptions ou aux nouveaux clients. Vérifiez les critères de l’offre."
  },
  "cadeaux-evenements": {
    "intro": "Découvrez les offres de cashback liées aux cadeaux, coffrets, fleurs et préparatifs d’événements.",
    "tip": "Vérifiez la date de livraison et, pour les coffrets ou cartes cadeaux, leur durée de validité et les restrictions de réservation.",
    "question": "Les cartes cadeaux donnent-elles toujours droit au cashback ?",
    "answer": "Non. Certaines offres portent précisément sur les bons d’achat, tandis que d’autres excluent les cartes cadeaux."
  },
  "grands-magasins-marketplaces": {
    "intro": "Comparez les offres de cashback des grands magasins, sites généralistes et marketplaces avant vos achats.",
    "tip": "Identifiez le vendeur de l’article et la catégorie du produit : sur une marketplace, les conditions peuvent varier selon le rayon ou le vendeur tiers.",
    "question": "Tous les vendeurs d’une marketplace sont-ils éligibles ?",
    "answer": "Pas nécessairement. Vérifiez les catégories de produits et les vendeurs inclus dans les conditions."
  },
  "services-professionnels": {
    "intro": "Retrouvez les offres de cashback et avantages référencés pour les services aux professionnels et leurs équipements.",
    "tip": "Comparez les tarifs récurrents, frais annexes et éventuelles durées d’engagement. Vérifiez si les commandes professionnelles ou facturées au nom d’une entreprise sont éligibles.",
    "question": "Une commande professionnelle donne-t-elle droit au cashback ?",
    "answer": "Cela dépend du marchand et des conditions de la plateforme, notamment du type de compte utilisé."
  },
  "vetements-femme": {
    "intro": "Comparez les offres de cashback des boutiques de vêtements femme pour vos achats de robes, pantalons, vestes et prêt-à-porter.",
    "tip": "Vérifiez les frais de retour et les règles de remboursement si vous commandez plusieurs tailles.",
    "question": "Le cashback est-il conservé après un retour partiel ?",
    "answer": "Il peut être recalculé sur les articles conservés, selon les conditions de la plateforme."
  },
  "vetements-homme": {
    "intro": "Retrouvez les offres de cashback pour les vêtements homme : chemises, jeans, manteaux, costumes et tenues décontractées.",
    "tip": "Comparez le prix d’une même référence et la politique d’échange, particulièrement pour les costumes et chaussures associées.",
    "question": "Une remise fidélité peut-elle être cumulée ?",
    "answer": "Cela dépend de l’offre et des règles relatives aux remises ou codes promotionnels."
  },
  "vetements-enfant-bebe": {
    "intro": "Comparez les offres des enseignes de vêtements pour enfants et bébés, du body aux tenues de rentrée scolaire.",
    "tip": "Pour les achats en lots et les changements de taille, regardez le prix par article et les frais de livraison.",
    "question": "Les lots de vêtements sont-ils éligibles ?",
    "answer": "Cela dépend des exclusions et conditions du marchand."
  },
  "lingerie-sous-vetements": {
    "intro": "Trouvez les offres de cashback des boutiques de lingerie, sous-vêtements, chaussettes et vêtements de nuit.",
    "tip": "Comparez les lots et vérifiez les modalités de retour, qui peuvent être spécifiques aux produits d’hygiène.",
    "question": "Peut-on cumuler une réduction sur un lot et le cashback ?",
    "answer": "Vérifiez que les lots promotionnels et les codes utilisés sont autorisés."
  },
  "jouets-jeux": {
    "intro": "Comparez les offres de cashback des magasins de jouets, jeux de société, figurines et loisirs créatifs.",
    "tip": "Comparez la référence exacte du jouet, les accessoires et les frais de livraison, surtout pour les listes de cadeaux.",
    "question": "Le cashback fonctionne-t-il avec le retrait en magasin ?",
    "answer": "Vérifiez les conditions de la commande et du mode de paiement."
  },
  "jeux-de-construction-educatifs": {
    "intro": "Retrouvez les offres de cashback sur les jeux de construction, puzzles, coffrets éducatifs et activités d’apprentissage.",
    "tip": "Comparez le numéro du coffret, l’âge recommandé et les pièces incluses. Certaines marques peuvent être exclues.",
    "question": "Les coffrets de construction sont-ils tous éligibles ?",
    "answer": "Les exclusions peuvent concerner une marque ou des références spécifiques ; consultez l’offre."
  },
  "puericulture-equipements-bebe": {
    "intro": "Comparez les offres de cashback sur les équipements de puériculture, poussettes, chaises hautes et accessoires de bébé.",
    "tip": "Comparez les équipements complets avec leurs accessoires, les frais de transport et les conditions de garantie.",
    "question": "Un pack de puériculture est-il éligible ?",
    "answer": "Il faut vérifier si le marchand autorise le cashback sur les packs ou les offres groupées."
  },
  "smartphones-accessoires": {
    "intro": "Comparez les offres de cashback sur les smartphones et accessoires : coques, chargeurs, écouteurs et protections.",
    "tip": "Comparez la capacité de stockage et la référence exacte. Les smartphones récents ou certaines marques peuvent être exclus d’une offre.",
    "question": "Le cashback s’applique-t-il aux nouveaux modèles de smartphones ?",
    "answer": "Pas toujours. Vérifiez les exclusions de marques et de modèles avant de commander."
  },
  "ordinateurs-tablettes": {
    "intro": "Retrouvez les offres de cashback pour les ordinateurs portables, PC de bureau et tablettes.",
    "tip": "Comparez les configurations à mémoire, stockage et processeur identiques, plutôt que le seul pourcentage annoncé.",
    "question": "Les configurations personnalisées sont-elles éligibles ?",
    "answer": "Cela dépend des conditions du fabricant et de la plateforme."
  },
  "high-tech-reconditionne-occasion": {
    "intro": "Comparez les offres des enseignes proposant des smartphones, ordinateurs et appareils électroniques reconditionnés ou d’occasion.",
    "tip": "Comparez l’état esthétique, la capacité de la batterie lorsqu’elle est précisée, la garantie et les frais de retour.",
    "question": "Le cashback est-il calculé sur un appareil reconditionné ?",
    "answer": "Il peut l’être si ce type de produit et le vendeur sont éligibles à l’offre."
  },
  "tv-audio-home-cinema": {
    "intro": "Comparez les offres de cashback sur les téléviseurs, enceintes, casques et équipements home cinéma.",
    "tip": "Vérifiez la référence exacte, les dimensions, les accessoires et les frais de livraison ; le prix peut varier entre versions proches.",
    "question": "Une opération de remboursement fabricant est-elle cumulable ?",
    "answer": "Cela dépend des règles de l’opération et de la plateforme de cashback."
  },
  "montres-objets-connectes": {
    "intro": "Retrouvez les offres de cashback sur les montres connectées, bracelets d’activité et autres objets connectés.",
    "tip": "Comparez les générations, variantes de taille et fonctionnalités, ainsi que les éventuels abonnements nécessaires.",
    "question": "Les accessoires d’une montre connectée sont-ils éligibles au cashback ?",
    "answer": "Vérifiez les produits inclus dans l’offre, car certaines gammes ou certains accessoires peuvent être exclus."
  }
};

export function getCategoryEditorial(slug: string | null): CategoryEditorial | undefined {
  return slug && Object.prototype.hasOwnProperty.call(content, slug) ? content[slug] : undefined;
}
