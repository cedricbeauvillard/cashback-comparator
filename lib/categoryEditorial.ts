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
  },
  "parfums": {
    "intro": "Comparez le cashback des parfumeries pour vos achats d’eaux de parfum, eaux de toilette et coffrets.",
    "tip": "Comparez le prix au millilitre et la concentration du parfum. Vérifiez les exclusions de grandes marques et la compatibilité des codes promotionnels.",
    "question": "Les coffrets de parfum sont-ils éligibles ?",
    "answer": "Vérifiez les conditions de l’offre : certaines marques ou éditions spéciales peuvent être exclues."
  },
  "maquillage-manucure": {
    "intro": "Retrouvez les offres de cashback sur le maquillage, les vernis, les accessoires et produits de manucure.",
    "tip": "Comparez les teintes et quantités identiques, surtout pour les palettes et coffrets ; regardez les frais de livraison avant les petits achats.",
    "question": "Les coffrets de maquillage sont-ils concernés ?",
    "answer": "Cela dépend de la marque, du produit et des conditions de la plateforme."
  },
  "soins-du-visage-du-corps": {
    "intro": "Comparez les offres de cashback sur les crèmes, nettoyants, soins du visage et produits pour le corps.",
    "tip": "Calculez le prix par 100 ml pour comparer les formats et vérifiez les conditions des programmes de fidélité.",
    "question": "Les produits en lot donnent-ils droit au cashback ?",
    "answer": "Les lots peuvent être éligibles ou exclus selon les modalités de l’offre."
  },
  "coiffure-soins-capillaires": {
    "intro": "Comparez les offres de cashback des boutiques de shampoings, soins capillaires, colorations et accessoires de coiffure.",
    "tip": "Comparez les contenances et frais de livraison ; les formats professionnels peuvent avoir un prix au litre différent.",
    "question": "Les marques professionnelles sont-elles éligibles ?",
    "answer": "Certaines gammes peuvent être exclues. Consultez la fiche de l’enseigne."
  },
  "beaute-bio-naturelle": {
    "intro": "Découvrez les offres de cashback sur les cosmétiques bio, naturels et les soins issus de boutiques spécialisées.",
    "tip": "Examinez séparément le prix, les ingrédients et les labels qui vous importent ; le cashback ne reflète pas la qualité du produit.",
    "question": "Un produit certifié bio est-il forcément éligible ?",
    "answer": "Non, les critères de cashback dépendent de l’offre, indépendamment de la certification."
  },
  "appareils-accessoires-de-beaute": {
    "intro": "Comparez le cashback sur les appareils de coiffure, brosses, accessoires de beauté et équipements de soin.",
    "tip": "Vérifiez la référence exacte, les accessoires inclus et la garantie, surtout pendant les opérations de promotion.",
    "question": "Le cashback est-il valable sur les appareils en promotion ?",
    "answer": "Vérifiez les exclusions concernant les produits remisés, les marques et les références."
  },
  "instituts-de-beaute-spas-coffrets-beaute": {
    "intro": "Retrouvez les offres de cashback sur les réservations de soins, spas, instituts et coffrets bien-être.",
    "tip": "Comparez le contenu du soin, sa durée, la date de validité et les modalités d’annulation avant la réservation.",
    "question": "Un coffret spa offre-t-il du cashback ?",
    "answer": "Cela dépend du vendeur, du type de coffret et des conditions de réservation."
  },
  "magasins-multisports": {
    "intro": "Comparez les offres de cashback des enseignes multisports pour vos achats de matériel, vêtements et chaussures.",
    "tip": "Si vous achetez plusieurs équipements, calculez le coût du panier complet, y compris livraison ou retrait, plutôt que le meilleur taux isolé.",
    "question": "Le cashback est-il identique sur tous les rayons ?",
    "answer": "Non, certaines enseignes appliquent des taux ou exclusions par catégorie de produits."
  },
  "vetements-de-sport": {
    "intro": "Retrouvez les offres de cashback sur les tenues de sport, vêtements techniques, survêtements et accessoires.",
    "tip": "Comparez les matières, tailles et frais d’échange, notamment pour les vêtements techniques achetés en ligne.",
    "question": "Les vêtements de sport soldés sont-ils éligibles ?",
    "answer": "Vérifiez les règles concernant les promotions et codes de réduction utilisés."
  },
  "chaussures-de-sport": {
    "intro": "Comparez le cashback sur les chaussures de sport : baskets d’entraînement, chaussures techniques et modèles spécialisés.",
    "tip": "Comparez la référence et la pointure, puis les frais de retour ; un taux élevé ne compense pas forcément un prix de départ supérieur.",
    "question": "Le cashback est-il conservé lors d’un échange ?",
    "answer": "La validation dépend du traitement de l’échange et des conditions de la plateforme."
  },
  "running-trail": {
    "intro": "Comparez les offres de cashback sur les chaussures de running et trail, vêtements techniques et accessoires de course à pied.",
    "tip": "Comparez le même modèle et la même génération de chaussures ; vérifiez les exclusions des nouveautés et les conditions de retour.",
    "question": "Peut-on bénéficier de cashback sur les nouveautés running ?",
    "answer": "Certaines références ou collections récentes peuvent être exclues ; vérifiez l’offre."
  },
  "cyclisme-vtt": {
    "intro": "Retrouvez les offres de cashback sur les vélos, équipements de cyclisme, VTT et pièces détachées.",
    "tip": "Vérifiez la taille, la compatibilité et le coût de livraison ou de montage avant de comparer les offres.",
    "question": "Les vélos électriques sont-ils concernés ?",
    "answer": "Vérifiez les exclusions et plafonds applicables aux vélos et équipements concernés."
  },
  "randonnee-camping-outdoor": {
    "intro": "Comparez les offres de cashback pour la randonnée, le camping, les sacs à dos et équipements de plein air.",
    "tip": "Comparez le poids, les dimensions et le matériel inclus ; pour une tente, examinez les caractéristiques du modèle exact.",
    "question": "Le matériel de camping volumineux est-il éligible ?",
    "answer": "L’éligibilité dépend de l’offre et les frais de livraison peuvent être exclus de son calcul."
  },
  "fitness-musculation-nutrition-sportive": {
    "intro": "Retrouvez les enseignes de matériel de fitness, musculation et articles de nutrition sportive référencées dans le comparateur.",
    "tip": "Pour les appareils de fitness, comparez les dimensions, accessoires, frais de livraison et conditions de garantie.",
    "question": "L’équipement de fitness volumineux donne-t-il droit au cashback ?",
    "answer": "Vérifiez les conditions du marchand et le traitement des frais de livraison."
  },
  "ski-sports-d-hiver": {
    "intro": "Comparez les offres de cashback sur les skis, snowboards, vêtements thermiques et équipements de sports d’hiver.",
    "tip": "Comparez les ensembles avec ou sans fixations et les frais de réglage, livraison ou retour.",
    "question": "La location de matériel de ski est-elle éligible ?",
    "answer": "Cela dépend du service réservé et des conditions de l’offre."
  },
  "natation-sports-nautiques": {
    "intro": "Comparez les offres de cashback pour la natation, la baignade et les équipements de sports nautiques.",
    "tip": "Vérifiez les tailles, les accessoires inclus et les frais de retour, particulièrement pour les combinaisons.",
    "question": "Les équipements nautiques en promotion sont-ils concernés ?",
    "answer": "Vérifiez les catégories incluses et les éventuelles exclusions de produits remisés."
  },
  "autres-sports-specialises": {
    "intro": "Retrouvez les offres de cashback des boutiques spécialisées dans les disciplines sportives et leurs équipements.",
    "tip": "Comparez les références techniques et la compatibilité du matériel avant de tenir compte du remboursement.",
    "question": "Existe-t-il des différences de cashback selon la discipline ?",
    "answer": "Oui, les offres peuvent différer selon l’enseigne, le rayon et les produits concernés."
  },
  "hotels": {
    "intro": "Comparez les offres de cashback pour vos réservations d’hôtels, chambres et hébergements hôteliers.",
    "tip": "Comparez les tarifs avec les mêmes conditions d’annulation et de petit-déjeuner, ainsi que les taxes éventuellement payables sur place.",
    "question": "Quand le cashback d’un hôtel est-il validé ?",
    "answer": "La validation peut intervenir après le séjour effectif et dépend des conditions de la plateforme."
  },
  "locations-de-vacances": {
    "intro": "Retrouvez les offres de cashback sur les locations de vacances, résidences touristiques et hébergements indépendants.",
    "tip": "Comparez le coût total du séjour avec ménage, frais de service et conditions d’annulation.",
    "question": "Les frais de ménage sont-ils inclus dans le cashback ?",
    "answer": "Pas nécessairement : la base de calcul est précisée par chaque offre."
  },
  "campings": {
    "intro": "Comparez les offres de cashback pour réserver un camping, mobil-home, emplacement ou hébergement de plein air.",
    "tip": "Comparez les dates, le type d’hébergement et le prix total avec les équipements ou prestations nécessaires.",
    "question": "Le cashback est-il disponible sur un séjour en camping hors saison ?",
    "answer": "Cela dépend des dates et des conditions de l’offre de réservation."
  },
  "billets-d-avion": {
    "intro": "Comparez les offres de cashback référencées pour réserver des billets d’avion.",
    "tip": "Comparez le même trajet et les mêmes conditions de bagages, modification et annulation ; certains frais peuvent être exclus du cashback.",
    "question": "Le cashback s’applique-t-il aux bagages supplémentaires ?",
    "answer": "La base de calcul peut exclure les options, taxes ou frais annexes : contrôlez les conditions."
  },
  "billets-de-train": {
    "intro": "Retrouvez les offres de cashback sur les réservations de billets de train auprès des services référencés.",
    "tip": "Comparez les horaires, tarifs et conditions d’échange identiques, ainsi que les éventuels frais de réservation.",
    "question": "Le cashback fonctionne-t-il sur les billets à tarif réduit ?",
    "answer": "Cela dépend du service de réservation et des exclusions de l’offre."
  },
  "bus-ferries-autres-transports": {
    "intro": "Comparez les offres de cashback sur les billets de bus, traversées en ferry et prestations de transport référencées.",
    "tip": "Pour un voyage en ferry, vérifiez si le tarif inclut le véhicule ; pour un bus, comparez les conditions de bagages.",
    "question": "Les options de transport sont-elles incluses dans le cashback ?",
    "answer": "Elles peuvent être exclues de la base de calcul selon les conditions de la plateforme."
  },
  "location-de-voitures-camping-cars": {
    "intro": "Comparez les offres de cashback pour les locations de voitures, véhicules et camping-cars.",
    "tip": "Comparez le kilométrage, la franchise, les options et les frais de restitution, indépendamment du taux de cashback.",
    "question": "Quand le cashback de location est-il confirmé ?",
    "answer": "La validation peut intervenir après la fin de la location et dépend des conditions de réservation."
  },
  "agences-de-voyages-sejours": {
    "intro": "Comparez le cashback des agences de voyages, voyagistes et offres de séjours organisés.",
    "tip": "Comparez les prestations réellement incluses, les conditions d’annulation et les frais de dossier ; les séjours ne sont pas tous comparables.",
    "question": "Le cashback est-il calculé sur l’intégralité d’un séjour ?",
    "answer": "Certaines taxes, options ou prestations peuvent être exclues de la base de calcul."
  },
  "croisieres": {
    "intro": "Retrouvez les offres de cashback pour les croisières et réservations auprès des voyagistes référencés.",
    "tip": "Comparez le type de cabine, les frais portuaires, les prestations incluses et les excursions payantes.",
    "question": "Le cashback est-il confirmé au moment de la réservation ?",
    "answer": "Il peut être validé après le voyage ; consultez les modalités de la plateforme."
  },
  "activites-excursions-visites-touristiques": {
    "intro": "Comparez les offres de cashback sur les visites touristiques, excursions, activités et billets d’entrée.",
    "tip": "Vérifiez les dates, les créneaux, la langue de la visite et les conditions d’annulation.",
    "question": "Une activité annulée donne-t-elle droit au cashback ?",
    "answer": "En général, le remboursement de la réservation peut annuler le cashback associé ; vérifiez les règles."
  },
  "parcs-d-attractions": {
    "intro": "Retrouvez les offres de cashback pour les billets de parcs d’attractions et réservations de loisirs.",
    "tip": "Comparez les dates, tarifs adultes et enfants et options incluses avant l’achat ; certains billets sont non modifiables.",
    "question": "Les pass saisonniers sont-ils éligibles ?",
    "answer": "Certains abonnements ou pass peuvent être exclus ; vérifiez l’offre de billetterie."
  },
  "ski-vacances-a-la-montagne": {
    "intro": "Comparez les offres de cashback sur les séjours au ski, hébergements en montagne et réservations associées.",
    "tip": "Comparez les prestations incluses comme forfait, matériel ou hébergement, et les dates exactes de votre séjour.",
    "question": "Le cashback s’applique-t-il au forfait de ski inclus ?",
    "answer": "Cela dépend des conditions de réservation et de la base de calcul définie par l’offre."
  },
  "meubles-ameublement": {
    "intro": "Comparez le cashback des enseignes de meubles pour l’aménagement de votre salon, chambre, salle à manger ou bureau.",
    "tip": "Intégrez la livraison et le montage au prix final ; un meuble vendu en modules peut nécessiter plusieurs éléments.",
    "question": "Les frais de livraison des meubles sont-ils remboursés ?",
    "answer": "Ils peuvent être exclus du calcul du cashback ; vérifiez les conditions."
  },
  "canapes-fauteuils": {
    "intro": "Retrouvez les offres de cashback sur les canapés, fauteuils, banquettes et sièges de salon.",
    "tip": "Comparez les dimensions, revêtements et configurations exactes, ainsi que le coût de livraison jusqu’à la pièce.",
    "question": "Un canapé personnalisé est-il éligible ?",
    "answer": "Les commandes sur mesure peuvent avoir des conditions particulières ou être exclues."
  },
  "literie-matelas": {
    "intro": "Comparez les offres de cashback sur les matelas, sommiers, oreillers et accessoires de literie.",
    "tip": "Comparez la même taille, technologie et durée d’essai, ainsi que les frais de retour ou de reprise.",
    "question": "Le cashback est-il conservé après un retour pendant la période d’essai ?",
    "answer": "Un remboursement peut entraîner l’annulation du cashback ; vérifiez les conditions."
  },
  "decoration-interieure": {
    "intro": "Retrouvez les offres de cashback sur les objets décoratifs, tapis, cadres et accessoires pour la maison.",
    "tip": "Pour vos achats en plusieurs articles, comparez le panier total et les frais de livraison plutôt que le taux affiché seul.",
    "question": "Les articles de décoration en déstockage sont-ils éligibles ?",
    "answer": "Les exclusions dépendent du marchand et de la plateforme."
  },
  "linge-de-maison-textiles": {
    "intro": "Comparez les offres de cashback sur le linge de lit, serviettes, rideaux et autres textiles de maison.",
    "tip": "Comparez les dimensions, matières et nombre de pièces compris dans les parures.",
    "question": "Les parures et ensembles sont-ils concernés ?",
    "answer": "Vérifiez les exclusions de lots, offres promotionnelles et marques."
  },
  "cuisine-arts-de-la-table": {
    "intro": "Comparez les offres de cashback sur la vaisselle, ustensiles, casseroles et accessoires de cuisine.",
    "tip": "Comparez le nombre de pièces, les matériaux et la compatibilité avec vos équipements avant l’achat.",
    "question": "Les services de table en coffret donnent-ils droit au cashback ?",
    "answer": "Cela dépend des exclusions du marchand et des conditions de l’offre."
  },
  "luminaires": {
    "intro": "Retrouvez les offres de cashback sur les lampes, plafonniers, suspensions et équipements d’éclairage.",
    "tip": "Comparez les luminaires avec ou sans ampoule et vérifiez les dimensions, raccordements et frais de transport.",
    "question": "Les ampoules et accessoires sont-ils toujours éligibles ?",
    "answer": "Vérifiez les catégories incluses dans l’offre ; elles peuvent différer selon le marchand."
  },
  "rangement-entretien-de-la-maison": {
    "intro": "Comparez les offres de cashback sur les solutions de rangement et les produits d’entretien de la maison.",
    "tip": "Mesurez l’espace disponible avant de choisir un rangement ; pour les produits récurrents, comparez les prix à l’unité.",
    "question": "Un achat en grand conditionnement donne-t-il droit au cashback ?",
    "answer": "Vérifiez les conditions relatives aux lots, abonnements et achats en volume."
  },
  "animaleries-generalistes": {
    "intro": "Comparez les offres de cashback des animaleries généralistes pour l’alimentation et les accessoires de vos animaux.",
    "tip": "Comparez le prix du panier complet, les seuils de livraison gratuite et les éventuels avantages réservés à une première commande.",
    "question": "Les offres sont-elles identiques pour les nouveaux et anciens clients ?",
    "answer": "Non, certaines animaleries proposent des conditions différentes selon le statut du client."
  },
  "alimentation-animale": {
    "intro": "Retrouvez les offres de cashback sur les croquettes, pâtées, friandises et aliments pour animaux.",
    "tip": "Comparez le prix au kilo du même produit, les quantités et les frais de livraison pour les sacs volumineux.",
    "question": "Les commandes d’alimentation par abonnement sont-elles éligibles ?",
    "answer": "Vérifiez si l’offre inclut les commandes récurrentes ou seulement le premier achat."
  },
  "accessoires-equipements-pour-animaux": {
    "intro": "Comparez les offres de cashback sur les équipements pour animaux : couchages, cages, jouets et accessoires.",
    "tip": "Vérifiez les dimensions, la compatibilité et la sécurité de l’équipement ; calculez les frais de livraison des articles volumineux.",
    "question": "Le cashback s’applique-t-il aux jouets et accessoires ?",
    "answer": "Cela dépend du rayon et des conditions de chaque offre."
  },
  "sante-soins-des-animaux": {
    "intro": "Retrouvez les enseignes de produits d’hygiène et de soins pour animaux référencées dans le comparateur.",
    "tip": "Choisissez les produits adaptés aux besoins de votre animal et, si nécessaire, demandez conseil à un vétérinaire. Vérifiez les exclusions du panier.",
    "question": "Tous les produits de soin animal sont-ils éligibles ?",
    "answer": "Non, des catégories de produits peuvent être exclues ; consultez les conditions."
  },
  "garde-services-animaliers": {
    "intro": "Retrouvez les offres de cashback référencées pour les services animaliers, garde et prestations associées.",
    "tip": "Comparez le service fourni, la durée de garde, les conditions d’annulation et les frais éventuels avant réservation.",
    "question": "Une garde annulée donne-t-elle droit au cashback ?",
    "answer": "Le cashback dépend généralement de la réalisation de la prestation et des conditions de la plateforme."
  },
  "chaussures": {
    "intro": "Comparez les offres de cashback des boutiques de chaussures pour trouver des modèles de ville, sandales et bottes.",
    "tip": "Comparez le modèle et la pointure exacts ; vérifiez le coût de retour si la taille ne convient pas.",
    "question": "Le cashback est-il conservé après un retour ?",
    "answer": "Un remboursement peut annuler le cashback associé ; les modalités dépendent de la plateforme."
  },
  "baskets-sneakers": {
    "intro": "Retrouvez les offres de cashback des boutiques de baskets, sneakers et chaussures lifestyle.",
    "tip": "Comparez le modèle, le coloris, la taille et la référence exacte. Certaines éditions ou lancements peuvent être exclus.",
    "question": "Les sneakers en édition limitée sont-elles éligibles ?",
    "answer": "Vérifiez les exclusions de marques et de références avant de commander."
  },
  "maroquinerie-sacs-bagages": {
    "intro": "Comparez le cashback sur les sacs à main, portefeuilles, valises et accessoires de voyage.",
    "tip": "Comparez les dimensions, le poids et la garantie des bagages ; pour un sac, vérifiez les matières et finitions du modèle exact.",
    "question": "Les articles de maroquinerie en outlet donnent-ils droit au cashback ?",
    "answer": "Les offres outlet peuvent avoir leurs propres exclusions ; vérifiez les modalités."
  },
  "bijoux-joaillerie": {
    "intro": "Retrouvez les offres de cashback des bijouteries et joailleries pour vos achats de bagues, colliers et bracelets.",
    "tip": "Vérifiez les caractéristiques du bijou, les pierres, les dimensions et les conditions de mise à taille ou de retour avant comparaison.",
    "question": "Les bijoux personnalisés sont-ils éligibles ?",
    "answer": "Certains articles gravés ou réalisés sur mesure peuvent être exclus selon les conditions."
  },
  "montres": {
    "intro": "Comparez les offres de cashback sur les montres classiques, chronographes et accessoires horlogers.",
    "tip": "Comparez la référence, le type de mouvement, les matériaux et les conditions de garantie de chaque modèle.",
    "question": "Une montre en promotion donne-t-elle droit au cashback ?",
    "answer": "Vérifiez les exclusions de marques et les règles de cumul promotionnel."
  },
  "lunettes-de-soleil-accessoires-de-mode": {
    "intro": "Retrouvez les offres de cashback sur les lunettes de soleil, ceintures et autres accessoires de mode.",
    "tip": "Comparez des références identiques et vérifiez les caractéristiques des verres lorsque vous achetez des lunettes.",
    "question": "Les accessoires de marques de luxe sont-ils éligibles ?",
    "answer": "Certaines marques ou gammes peuvent être exclues ; consultez les modalités."
  },
  "bricolage-outillage": {
    "intro": "Comparez les offres de cashback sur les outils manuels, électroportatifs et fournitures de bricolage.",
    "tip": "Vérifiez si la batterie, le chargeur ou les embouts sont compris dans le coffret avant de comparer le coût d’un outil.",
    "question": "Les packs d’outillage en promotion sont-ils éligibles ?",
    "answer": "Vérifiez les exclusions de lots, de marques et de codes promotionnels."
  },
  "construction-travaux-renovation": {
    "intro": "Retrouvez les offres de cashback sur les matériaux de construction, fournitures et produits de rénovation.",
    "tip": "Comparez les quantités utiles pour votre chantier et les frais de livraison des matériaux volumineux avant de commander.",
    "question": "Les achats en grande quantité donnent-ils droit au cashback ?",
    "answer": "Des plafonds ou exclusions peuvent s’appliquer aux commandes en volume et aux comptes professionnels."
  },
  "electricite-plomberie-sanitaire": {
    "intro": "Comparez les offres de cashback des enseignes d’électricité, plomberie et équipements sanitaires.",
    "tip": "Vérifiez les dimensions, normes et compatibilités des références nécessaires à votre installation ; ne comparez que des produits adaptés.",
    "question": "Le matériel professionnel est-il éligible ?",
    "answer": "Vérifiez si l’offre inclut les produits et commandes de nature professionnelle."
  },
  "jardinage-plantes": {
    "intro": "Comparez les offres de cashback des jardineries pour vos achats de plantes, graines et matériel de jardinage.",
    "tip": "Tenez compte des dimensions, des besoins de la plante et des modalités de livraison ; les végétaux peuvent avoir des frais spécifiques.",
    "question": "Le cashback est-il applicable aux plantes livrées ?",
    "answer": "Vérifiez si les végétaux et leur mode d’expédition font partie des produits éligibles."
  },
  "mobilier-de-jardin-amenagement-exterieur": {
    "intro": "Retrouvez les offres de cashback sur les salons de jardin, parasols et équipements d’aménagement extérieur.",
    "tip": "Comparez les dimensions, matières, accessoires compris et frais de transport des meubles d’extérieur.",
    "question": "Les ensembles de salon de jardin sont-ils éligibles ?",
    "answer": "Les offres groupées peuvent avoir des conditions distinctes ; vérifiez la fiche de l’enseigne."
  },
  "piscines-spas-barbecues": {
    "intro": "Comparez les offres de cashback sur les piscines, spas, barbecues et accessoires d’aménagement estival.",
    "tip": "Vérifiez les dimensions et les équipements nécessaires à l’installation ; comparez le coût total avec accessoires et livraison.",
    "question": "Les accessoires inclus dans un pack sont-ils couverts ?",
    "answer": "Cela dépend de la référence et des modalités de l’offre."
  },
  "renovation-energetique-panneaux-solaires": {
    "intro": "Retrouvez les offres de cashback référencées pour certains équipements de rénovation énergétique et panneaux solaires.",
    "tip": "Comparez les caractéristiques du matériel, les garanties et le coût complet de l’installation ; une prime ne remplace pas l’examen du devis.",
    "question": "Une offre de cashback couvre-t-elle la pose ?",
    "answer": "Cela dépend du fournisseur et de la prestation incluse ; vérifiez les conditions avant de signer un devis."
  },
  "gros-electromenager": {
    "intro": "Comparez le cashback des enseignes de gros électroménager pour vos achats de réfrigérateurs, lave-linge ou fours.",
    "tip": "Comparez le modèle exact, les dimensions, l’efficacité énergétique annoncée et les frais de livraison ou installation.",
    "question": "La reprise de l’ancien appareil donne-t-elle du cashback ?",
    "answer": "Vérifiez le traitement des services annexes et de leur coût dans les conditions."
  },
  "petit-electromenager": {
    "intro": "Retrouvez les offres de cashback sur les appareils de petit électroménager pour la cuisine et le quotidien.",
    "tip": "Comparez les puissances, capacités et accessoires fournis plutôt que les seuls taux affichés.",
    "question": "Un appareil vendu avec des accessoires est-il éligible ?",
    "answer": "Vérifiez les règles concernant les packs et références concernées."
  },
  "robots-de-cuisine-machines-a-cafe": {
    "intro": "Comparez les offres de cashback sur les robots de cuisine, machines à café et appareils de préparation.",
    "tip": "Comparez les capacités, accessoires inclus et consommables nécessaires à l’usage régulier de l’appareil.",
    "question": "Les capsules ou accessoires achetés avec la machine sont-ils concernés ?",
    "answer": "Les catégories de consommables et appareils peuvent avoir des conditions différentes."
  },
  "aspirateurs-entretien": {
    "intro": "Retrouvez les offres de cashback sur les aspirateurs, robots aspirateurs et appareils d’entretien du logement.",
    "tip": "Vérifiez les accessoires, filtres et consommables, ainsi que l’autonomie annoncée pour un appareil sans fil.",
    "question": "Les accessoires de rechange donnent-ils droit au cashback ?",
    "answer": "Certaines catégories de pièces et consommables peuvent être exclues."
  },
  "chauffage-climatisation-traitement-de-l-air": {
    "intro": "Comparez les offres de cashback sur les équipements de chauffage, climatiseurs, ventilateurs et purificateurs d’air.",
    "tip": "Comparez les performances annoncées, la taille de l’appareil et les éventuels frais d’installation ou de filtres de remplacement.",
    "question": "Le cashback inclut-il les services de pose ?",
    "answer": "Uniquement si ces prestations sont éligibles selon les conditions de l’offre."
  },
  "supermarches-hypermarches": {
    "intro": "Comparez le cashback des supermarchés et hypermarchés référencés pour vos courses alimentaires et achats du quotidien.",
    "tip": "Comparez le panier complet avec les bons d’achat utilisables, les minima de commande et les rayons exclus.",
    "question": "Le cashback est-il utilisable dans tous les magasins ?",
    "answer": "Vérifiez les enseignes, points de vente et modes de paiement participants."
  },
  "courses-en-ligne-drive-livraison": {
    "intro": "Retrouvez les offres de cashback sur les courses en ligne, retraits drive et services de livraison à domicile.",
    "tip": "Comparez les frais de livraison, le seuil minimal de panier et les conditions réservées à une première commande.",
    "question": "Le retrait drive est-il éligible au cashback ?",
    "answer": "Cela dépend du mode de commande et des conditions de la plateforme."
  },
  "livraison-de-repas": {
    "intro": "Comparez les offres de cashback référencées sur les services de livraison de repas.",
    "tip": "Vérifiez les frais de service, de livraison et le montant minimal du panier, ainsi que le statut de nouveau client.",
    "question": "Les frais de livraison d’un repas sont-ils inclus dans le cashback ?",
    "answer": "Leur inclusion dépend de la base de calcul indiquée par l’offre."
  },
  "restaurants-restauration-rapide": {
    "intro": "Retrouvez les offres de cashback liées aux restaurants, chaînes de restauration et services de commande de repas.",
    "tip": "Vérifiez si l’offre concerne les commandes en ligne, les bons d’achat ou le paiement sur place, ainsi que les restaurants participants.",
    "question": "Une commande au comptoir est-elle éligible ?",
    "answer": "Seulement si le type d’offre et le restaurant permettent ce mode d’achat."
  },
  "epicerie-fine-produits-du-terroir": {
    "intro": "Comparez les offres de cashback sur les boutiques d’épicerie fine, produits régionaux et spécialités alimentaires.",
    "tip": "Comparez le poids, les quantités et les frais d’expédition, notamment pour les produits frais ou fragiles.",
    "question": "Les paniers de produits régionaux sont-ils concernés ?",
    "answer": "Vérifiez si les coffrets, paniers et produits concernés sont éligibles."
  },
  "alimentation-bio-specialisee": {
    "intro": "Retrouvez les offres de cashback sur les boutiques d’alimentation bio et produits alimentaires spécialisés.",
    "tip": "Comparez les prix au kilo et les frais d’envoi pour des produits identiques ; vérifiez les labels indépendamment du taux.",
    "question": "Les abonnements aux produits alimentaires sont-ils concernés ?",
    "answer": "Certaines offres sont limitées à une première commande ; consultez leurs modalités."
  },
  "cafe-the-chocolats-confiseries": {
    "intro": "Comparez les offres de cashback sur le café, le thé, les chocolats et confiseries auprès des boutiques référencées.",
    "tip": "Comparez le prix au kilo, le nombre de portions et la compatibilité des capsules avec votre machine.",
    "question": "Les capsules et coffrets sont-ils toujours éligibles ?",
    "answer": "Le cashback dépend des références incluses et des règles relatives aux lots ou abonnements."
  },
  "vins-bieres-spiritueux": {
    "intro": "Retrouvez les enseignes de boissons référencées et les conditions de cashback indiquées pour les achats autorisés.",
    "tip": "Comparez les caractéristiques du produit et les frais de livraison ; la vente d’alcool est réservée aux personnes légalement autorisées à acheter.",
    "question": "Les frais d’expédition sont-ils inclus dans le calcul ?",
    "answer": "Les conditions de la plateforme précisent la base éligible et les éventuelles exclusions."
  },
  "box-alimentaires-paniers-recettes": {
    "intro": "Comparez les offres de cashback sur les box alimentaires, produits en coffret et paniers de recettes.",
    "tip": "Regardez le prix par portion, les frais de livraison et le tarif normal après une promotion de bienvenue.",
    "question": "Le cashback est-il valable sur les livraisons suivantes ?",
    "answer": "Il peut être réservé à une première commande ou souscription ; vérifiez les conditions."
  },
  "jeux-video-consoles-gaming": {
    "intro": "Comparez les offres de cashback sur les jeux vidéo, consoles, manettes, accessoires et équipements gaming.",
    "tip": "Comparez la version du jeu, le support et les accessoires inclus. Les consoles ou précommandes peuvent être exclues même si d’autres produits sont éligibles.",
    "question": "Les jeux dématérialisés et précommandes donnent-ils droit au cashback ?",
    "answer": "Cela dépend des règles de l’enseigne et des catégories couvertes par l’offre."
  },
  "jeux-de-societe-collections": {
    "intro": "Retrouvez les offres de cashback sur les jeux de société, jeux de cartes, figurines et articles de collection.",
    "tip": "Comparez l’édition, la langue, les extensions incluses et les frais de livraison pour un produit identique.",
    "question": "Les articles de collection en édition limitée sont-ils éligibles ?",
    "answer": "Certaines références ou précommandes peuvent être exclues."
  },
  "livres-bd-mangas": {
    "intro": "Comparez les offres de cashback des librairies et boutiques de livres, bandes dessinées et mangas.",
    "tip": "Vérifiez l’édition, le format et les frais de livraison ; certains articles peuvent être exclus de l’offre en raison des conditions de vente.",
    "question": "Les livres et livres numériques sont-ils toujours concernés ?",
    "answer": "Les conditions peuvent différer selon le format, la catégorie et le marchand."
  },
  "presse-magazines": {
    "intro": "Retrouvez les offres de cashback sur les achats de presse, magazines et abonnements aux publications référencées.",
    "tip": "Comparez la durée de l’abonnement, le nombre de numéros et le tarif après une offre de lancement.",
    "question": "Le renouvellement d’un abonnement est-il éligible ?",
    "answer": "Les offres peuvent être limitées aux premières souscriptions ; consultez leurs conditions."
  },
  "musique-instruments": {
    "intro": "Comparez les offres de cashback sur les instruments de musique, accessoires, disques et équipements musicaux.",
    "tip": "Comparez les références exactes et accessoires fournis ; pour un instrument, vérifiez la garantie et les frais de retour.",
    "question": "Les instruments en packs sont-ils concernés ?",
    "answer": "Vérifiez les exclusions concernant les offres groupées et les marques."
  },
  "cinema-concerts-spectacles": {
    "intro": "Retrouvez les offres de cashback sur les billets de cinéma, places de concerts et spectacles.",
    "tip": "Comparez la date, la catégorie de place, les frais de réservation et les conditions d’échange ou annulation.",
    "question": "Les frais de billetterie donnent-ils droit au cashback ?",
    "answer": "Ils peuvent être exclus de la base de calcul ; vérifiez les modalités."
  },
  "billetterie-sportive-evenements": {
    "intro": "Comparez les offres de cashback sur les billets de rencontres sportives et événements référencés.",
    "tip": "Comparez le match ou l’événement exact, le placement, les frais de service et les conditions de revente ou d’échange.",
    "question": "Les abonnements et pass sportifs sont-ils éligibles ?",
    "answer": "Les conditions peuvent distinguer billets unitaires et abonnements."
  },
  "loisirs-creatifs-couture-mercerie": {
    "intro": "Comparez les offres de cashback sur les fournitures de loisirs créatifs, tissus, fils et matériel de mercerie.",
    "tip": "Comparez les longueurs, formats et quantités réellement incluses ; un prix au mètre facilite la comparaison des matières.",
    "question": "Les fournitures au détail sont-elles éligibles ?",
    "answer": "Vérifiez si les coupons, articles découpés et lots figurent dans les produits admissibles."
  },
  "activites-sorties-de-loisirs": {
    "intro": "Retrouvez les offres de cashback sur les réservations d’activités, sorties en famille et loisirs référencés.",
    "tip": "Comparez la durée, le nombre de participants, le créneau choisi et les règles de report ou annulation.",
    "question": "Le cashback est-il validé si une sortie est reportée ?",
    "answer": "Le traitement dépend de la réservation et des conditions de la plateforme."
  },
  "pharmacie-parapharmacie": {
    "intro": "Retrouvez les enseignes de pharmacie et parapharmacie référencées dans le comparateur de cashback.",
    "tip": "Vérifiez les produits admissibles et les exclusions du panier. Le choix d’un produit de santé ne doit pas dépendre d’un avantage commercial.",
    "question": "Le cashback couvre-t-il tous les articles de parapharmacie ?",
    "answer": "Non, les catégories de produits admissibles varient selon le marchand et l’offre."
  },
  "complements-alimentaires-nutrition": {
    "intro": "Retrouvez les boutiques spécialisées en nutrition et les conditions des offres référencées.",
    "tip": "Comparez les conditions de vente et les frais de livraison ; le cashback ne constitue pas un critère d’efficacité ou d’adéquation d’un produit.",
    "question": "Un abonnement chez une boutique de nutrition est-il éligible ?",
    "answer": "Il peut être exclu ou réservé à une première commande ; consultez les modalités."
  },
  "optique-lunettes-lentilles": {
    "intro": "Comparez les offres référencées auprès des enseignes d’optique, lunettes et lentilles.",
    "tip": "Vérifiez les caractéristiques et services inclus, ainsi que les exclusions, avant de comparer une offre commerciale.",
    "question": "Les accessoires d’optique peuvent-ils donner droit au cashback ?",
    "answer": "Vérifiez les produits admissibles et les conditions de l’enseigne."
  },
  "hygiene-materiel-medical": {
    "intro": "Retrouvez les enseignes d’hygiène et de matériel médical référencées dans notre comparateur.",
    "tip": "Comparez les références et les conditions de vente ; ne choisissez pas un équipement médical sur la seule base d’une récompense.",
    "question": "Une commande de matériel médical est-elle éligible ?",
    "answer": "Les exclusions varient selon le type de produit et l’offre ; consultez les conditions."
  },
  "bien-etre-relaxation-medecines-douces": {
    "intro": "Retrouvez les boutiques et prestations de relaxation et de bien-être référencées.",
    "tip": "Vérifiez le contenu, la durée et les frais d’une prestation avant de réserver ; les offres ne constituent pas une indication sur ses effets pour la santé.",
    "question": "Une séance réservée puis annulée est-elle éligible ?",
    "answer": "La validation dépend de la réalisation de la prestation et des conditions de l’offre."
  },
  "bien-etre-intime": {
    "intro": "Retrouvez les enseignes spécialisées en hygiène intime et bien-être référencées dans le comparateur.",
    "tip": "Vérifiez les modalités d’achat, de livraison et d’éligibilité de la commande, sans présumer que toute la boutique est couverte.",
    "question": "Le cashback couvre-t-il tous les rayons de ces enseignes ?",
    "answer": "Vérifiez les conditions et les catégories de produits admissibles."
  },
  "achat-de-vehicules-leasing": {
    "intro": "Retrouvez les offres référencées concernant les services automobiles, achat de véhicules et location longue durée.",
    "tip": "Examinez séparément le coût du véhicule, les sommes dues et les engagements contractuels ; une prime ne suffit pas à comparer deux contrats.",
    "question": "Une réservation suffit-elle pour recevoir une prime ?",
    "answer": "La validation peut dépendre de la réalisation de l’achat ou du contrat et des conditions de l’offre."
  },
  "pieces-accessoires-automobiles": {
    "intro": "Comparez les offres de cashback sur les pièces détachées et accessoires pour automobiles.",
    "tip": "Vérifiez la compatibilité avec le modèle et la motorisation de votre voiture avant la commande, ainsi que les modalités de retour.",
    "question": "Les pièces en échange standard sont-elles éligibles ?",
    "answer": "Vérifiez si les consignes, accessoires ou références concernées sont inclus dans la base de calcul."
  },
  "pneus-jantes": {
    "intro": "Comparez le cashback des enseignes de pneus et jantes pour votre véhicule.",
    "tip": "Comparez les références à dimensions et caractéristiques identiques, ainsi que le coût du montage et de l’équilibrage.",
    "question": "Le montage des pneus est-il compris dans le cashback ?",
    "answer": "Il peut être exclu ; vérifiez si les prestations de montage sont admissibles."
  },
  "entretien-reparation-automobile": {
    "intro": "Retrouvez les offres référencées pour l’entretien automobile, les services de réparation et les centres auto.",
    "tip": "Comparez le contenu du forfait, les pièces et opérations incluses, et les possibilités de réservation en ligne.",
    "question": "Une prestation payée au garage donne-t-elle droit au cashback ?",
    "answer": "Cela dépend du mode de réservation, de paiement et des modalités de l’offre."
  },
  "moto-scooter-equipements": {
    "intro": "Comparez les offres de cashback des enseignes d’équipements moto, scooter, pièces et accessoires.",
    "tip": "Vérifiez les tailles, les homologations applicables et la compatibilité du matériel avant de comparer les avantages commerciaux.",
    "question": "Les équipements moto soldés sont-ils éligibles ?",
    "answer": "Vérifiez les exclusions de marques et d’articles remisés."
  },
  "velos-electriques-mobilite-urbaine": {
    "intro": "Retrouvez les offres de cashback sur les vélos électriques et équipements de mobilité urbaine.",
    "tip": "Comparez les caractéristiques, la garantie, le service après-vente et les frais de montage ou livraison.",
    "question": "Les accessoires achetés avec un vélo électrique sont-ils éligibles ?",
    "answer": "La base de calcul peut exclure certaines références et prestations ; consultez l’offre."
  },
  "carburant-recharge-electrique-stationnement": {
    "intro": "Retrouvez les offres référencées liées au carburant, à la recharge électrique et au stationnement.",
    "tip": "Vérifiez les stations ou réseaux participants, les éventuels frais d’abonnement et les modes de paiement autorisés.",
    "question": "Une recharge payée avec une carte est-elle éligible ?",
    "answer": "Seulement si le réseau et le mode de paiement respectent les modalités de l’offre."
  },
  "vtc-covoiturage-services-automobiles": {
    "intro": "Comparez les offres de cashback référencées pour les services de VTC, covoiturage et déplacements automobiles.",
    "tip": "Comparez le prix total de la course, les frais annexes et les conditions de réservation.",
    "question": "Une deuxième course est-elle éligible ?",
    "answer": "Certaines offres sont réservées au premier trajet ou aux nouveaux utilisateurs."
  },
  "cartes-cadeaux": {
    "intro": "Retrouvez les offres de cashback liées à l’achat de cartes cadeaux et bons d’achat référencés.",
    "tip": "Vérifiez la date de validité, les magasins participants et la possibilité d’utiliser le solde en plusieurs fois.",
    "question": "Peut-on acheter une carte cadeau avec du cashback ?",
    "answer": "Oui lorsque l’offre porte sur ce type de bon et que ses conditions sont respectées."
  },
  "coffrets-cadeaux-experiences": {
    "intro": "Comparez les offres de cashback sur les coffrets cadeaux, expériences et activités à offrir.",
    "tip": "Vérifiez la durée de validité, les réservations disponibles et les modalités d’échange du coffret.",
    "question": "Une expérience réservée ultérieurement est-elle éligible ?",
    "answer": "L’offre peut porter sur l’achat du coffret ou sur l’activité ; vérifiez son fonctionnement."
  },
  "cadeaux-personnalises-impression-photo": {
    "intro": "Comparez le cashback des boutiques de cadeaux personnalisés, livres photo et impression de souvenirs.",
    "tip": "Vérifiez les dimensions, le nombre de pages, les options d’impression et les délais de fabrication.",
    "question": "Les options de personnalisation sont-elles incluses ?",
    "answer": "La base de calcul peut exclure certaines options ou frais, selon l’offre."
  },
  "fleurs-bouquets": {
    "intro": "Retrouvez les offres de cashback des fleuristes et services de livraison de bouquets référencés.",
    "tip": "Comparez la composition, le format du bouquet, les dates de livraison et les frais selon la destination.",
    "question": "Les frais de livraison de fleurs sont-ils éligibles ?",
    "answer": "Ils peuvent être exclus ; vérifiez la base de calcul précisée dans l’offre."
  },
  "mariage-anniversaires-articles-de-fete": {
    "intro": "Comparez les offres de cashback sur les décorations de fête, accessoires de mariage et articles d’anniversaire.",
    "tip": "Vérifiez les quantités, dimensions et délais de livraison avant l’événement ; comparez le coût du panier complet.",
    "question": "Les articles de fête personnalisés sont-ils concernés ?",
    "answer": "Les commandes sur mesure peuvent avoir des exclusions propres à chaque boutique."
  },
  "banques-en-ligne-comptes-courants": {
    "intro": "Retrouvez les offres promotionnelles référencées pour les banques en ligne et ouvertures de comptes courants.",
    "tip": "Examinez les frais, conditions et services associés au compte indépendamment de la prime annoncée.",
    "question": "L’ouverture d’un compte garantit-elle une prime ?",
    "answer": "Non ; les critères d’éligibilité et étapes de validation sont précisés par chaque offre."
  },
  "cartes-bancaires-moyens-de-paiement": {
    "intro": "Retrouvez les offres référencées concernant les cartes bancaires et services de paiement.",
    "tip": "Comparez les cotisations, frais et conditions d’utilisation avant de tenir compte d’une récompense promotionnelle.",
    "question": "Une prime est-elle versée dès la demande de carte ?",
    "answer": "Pas nécessairement : elle peut être soumise à des conditions d’acceptation ou d’utilisation."
  },
  "banques-comptes-professionnels": {
    "intro": "Retrouvez les offres référencées pour les banques professionnelles et comptes destinés aux entreprises.",
    "tip": "Comparez les frais de tenue de compte, les services inclus et les conditions propres à votre activité.",
    "question": "Une prime est-elle accessible à toutes les entreprises ?",
    "answer": "Les critères varient selon l’établissement, le statut de l’entreprise et l’offre."
  },
  "epargne-bourse-investissement": {
    "intro": "Retrouvez les offres promotionnelles recensées pour les services d’épargne, de bourse et d’investissement.",
    "tip": "Consultez les documents contractuels, les risques et les frais ; l’avantage commercial ne doit pas guider une décision d’investissement.",
    "question": "Une récompense affichée signifie-t-elle que le placement est sans risque ?",
    "answer": "Non, elle constitue un avantage distinct des risques et modalités du produit."
  },
  "cryptomonnaies": {
    "intro": "Retrouvez les offres promotionnelles recensées auprès des services liés aux cryptomonnaies.",
    "tip": "Examinez les risques, conditions de détention, frais et documents du service indépendamment d’un bonus ; celui-ci ne garantit ni gain ni sécurité.",
    "question": "La récompense promotionnelle garantit-elle un rendement ?",
    "answer": "Non, elle est distincte de l’évolution éventuelle de la valeur des actifs et des frais."
  },
  "credits-financement": {
    "intro": "Retrouvez les offres référencées concernant les services de crédit et financement.",
    "tip": "Examinez les frais, la durée, le coût total et les obligations contractuelles avant toute décision ; une prime ne les remplace pas.",
    "question": "Une simple simulation donne-t-elle droit à une prime ?",
    "answer": "Cela dépend de l’offre ; la validation peut être conditionnée à une souscription effective."
  },
  "assurance-auto-moto": {
    "intro": "Retrouvez les offres référencées pour les assurances auto et moto.",
    "tip": "Comparez les garanties, exclusions, franchises et conditions contractuelles indépendamment de la récompense.",
    "question": "Un devis d’assurance suffit-il pour recevoir une prime ?",
    "answer": "Certaines offres exigent une souscription effective ou d’autres étapes précisées dans leurs modalités."
  },
  "assurance-habitation": {
    "intro": "Retrouvez les offres référencées auprès des assureurs habitation.",
    "tip": "Comparez les garanties, franchises et conditions tenant à votre logement avant de prendre en compte un avantage promotionnel.",
    "question": "La prime est-elle validée dès la demande de devis ?",
    "answer": "Pas nécessairement ; consultez les critères de souscription et de validation."
  },
  "mutuelle-assurance-sante": {
    "intro": "Retrouvez les offres référencées pour les services de complémentaire santé et assurances santé.",
    "tip": "Examinez les garanties, exclusions, cotisations et documents contractuels ; une offre promotionnelle ne remplace pas cette comparaison.",
    "question": "La récompense est-elle disponible pour tout contrat ?",
    "answer": "Les contrats et profils admissibles varient selon l’assureur et les conditions de l’offre."
  },
  "autres-assurances": {
    "intro": "Retrouvez les offres promotionnelles recensées auprès d’assureurs spécialisés.",
    "tip": "Comparez le périmètre des garanties, les exclusions et la durée du contrat indépendamment de la prime.",
    "question": "Une prime couvre-t-elle tous les types d’assurances d’un assureur ?",
    "answer": "L’offre peut être limitée à un produit ou à un profil de souscripteur particulier."
  },
  "forfaits-mobiles-esim": {
    "intro": "Comparez les offres de cashback référencées sur les forfaits mobiles, cartes SIM et eSIM.",
    "tip": "Comparez le prix mensuel, les données incluses, la couverture recherchée et les frais d’activation ou changement de forfait.",
    "question": "Un changement de forfait chez le même opérateur est-il éligible ?",
    "answer": "Certaines offres exigent une nouvelle ligne ou un nouveau client ; consultez les conditions."
  },
  "box-internet-fibre": {
    "intro": "Retrouvez les offres référencées sur les abonnements internet, fibre et box.",
    "tip": "Comparez le tarif après promotion, les frais de mise en service ou de résiliation et les services inclus.",
    "question": "Une migration vers la fibre est-elle éligible ?",
    "answer": "Cela dépend du fournisseur et de la nature de la souscription admissible."
  },
  "television-streaming-video": {
    "intro": "Comparez les offres référencées pour les services de télévision et streaming vidéo.",
    "tip": "Vérifiez le catalogue qui vous intéresse, le nombre d’écrans, les publicités et les conditions de renouvellement.",
    "question": "Le cashback est-il versé à chaque mensualité ?",
    "answer": "Ce n’est pas garanti : les offres peuvent être limitées à une première souscription."
  },
  "streaming-musical-abonnements-numeriques": {
    "intro": "Retrouvez les offres de cashback référencées pour le streaming musical et les abonnements numériques.",
    "tip": "Comparez la formule individuelle ou familiale et le tarif normal après une période d’essai.",
    "question": "Une période d’essai gratuite déclenche-t-elle un cashback ?",
    "answer": "La validation peut exiger un abonnement payant selon les conditions de l’offre."
  },
  "fournisseurs-d-electricite-de-gaz": {
    "intro": "Retrouvez les offres promotionnelles référencées pour les fournisseurs de gaz et d’électricité.",
    "tip": "Comparez le coût de l’abonnement et de la consommation, les conditions d’évolution des prix et les documents contractuels.",
    "question": "Une demande de changement de fournisseur suffit-elle ?",
    "answer": "La récompense peut dépendre de l’activation effective du contrat et d’autres conditions."
  },
  "alarmes-telesurveillance": {
    "intro": "Comparez les offres référencées pour les systèmes d’alarme et services de télésurveillance.",
    "tip": "Comparez le coût du matériel, de la pose et de l’abonnement, ainsi que la durée d’engagement et les services inclus.",
    "question": "L’installation est-elle comptabilisée dans le cashback ?",
    "answer": "Cela dépend de la prestation et de la base de calcul prévue par l’offre."
  },
  "vpn-antivirus-cybersecurite": {
    "intro": "Retrouvez les offres de cashback sur les abonnements VPN, antivirus et logiciels de sécurité numérique.",
    "tip": "Comparez les fonctionnalités, le nombre d’appareils et le coût du renouvellement ; vérifiez la provenance et la fiabilité du service.",
    "question": "Le renouvellement d’une licence est-il éligible ?",
    "answer": "Certaines offres ne couvrent que les premiers achats ou abonnements."
  },
  "marketplaces-generalistes": {
    "intro": "Comparez les offres de cashback référencées auprès des marketplaces généralistes.",
    "tip": "Identifiez le vendeur de l’article, les frais de livraison, le rayon et les exclusions avant d’acheter.",
    "question": "Tous les vendeurs partenaires sont-ils couverts ?",
    "answer": "Non, l’offre peut être limitée à certaines enseignes partenaires ou catégories de produits."
  },
  "grands-magasins": {
    "intro": "Retrouvez les offres de cashback des grands magasins pour vos achats de mode, beauté et maison.",
    "tip": "Vérifiez les marques exclues et les différences de conditions entre site en ligne et bon d’achat en magasin.",
    "question": "Le cashback est-il identique sur chaque rayon ?",
    "answer": "Certaines offres varient selon le rayon, la marque ou le mode de commande."
  },
  "ventes-privees": {
    "intro": "Comparez les offres de cashback des sites de ventes privées et opérations éphémères.",
    "tip": "Vérifiez le prix total, les délais de livraison et la compatibilité de l’offre avec la vente promotionnelle.",
    "question": "Le cashback fonctionne-t-il sur une vente privée ?",
    "answer": "Cela dépend des opérations et catégories autorisées par les conditions du marchand."
  },
  "discount-destockage-outlets": {
    "intro": "Retrouvez les offres de cashback sur les boutiques de discount, déstockage et outlets.",
    "tip": "Comparez la référence exacte et l’état du produit, les frais de retour et les conditions des opérations de déstockage.",
    "question": "Les articles en fin de série sont-ils éligibles ?",
    "answer": "Les exclusions relatives aux déstockages varient selon la boutique et l’offre."
  },
  "seconde-main-petites-annonces": {
    "intro": "Retrouvez les offres référencées sur les services de seconde main et petites annonces.",
    "tip": "Comparez l’état, les frais de protection ou de livraison et les modalités de retour ; vérifiez l’identité du vendeur.",
    "question": "Les achats à un particulier sont-ils couverts ?",
    "answer": "L’éligibilité dépend du service et du type de transaction concerné par l’offre."
  },
  "hebergement-web-creation-de-sites": {
    "intro": "Comparez les offres de cashback sur les hébergements web, noms de domaine et services de création de sites.",
    "tip": "Comparez le tarif de renouvellement, les services inclus, les limites techniques et les frais de transfert.",
    "question": "Le renouvellement d’un hébergement est-il éligible ?",
    "answer": "Certaines offres ne concernent que de nouvelles souscriptions ou certains plans."
  },
  "logiciels-services-numeriques-intelligence-artificielle": {
    "intro": "Retrouvez les offres de cashback sur les logiciels, services numériques et outils d’intelligence artificielle référencés.",
    "tip": "Comparez les limites d’usage, le nombre de licences, le prix du renouvellement et les règles de traitement des données.",
    "question": "Les extensions et options payantes sont-elles éligibles ?",
    "answer": "Elles peuvent être exclues du calcul selon la licence et les conditions."
  },
  "fournitures-de-bureau-impression-professionnelle": {
    "intro": "Comparez les offres de cashback sur les fournitures de bureau, services d’impression et équipements professionnels.",
    "tip": "Comparez le prix par unité, les quantités minimales, les frais de livraison et la qualité du service d’impression.",
    "question": "Les achats en volume donnent-ils droit au cashback ?",
    "answer": "Vérifiez les plafonds, exclusions de comptes professionnels et règles de facturation."
  },
  "services-aux-entreprises-entrepreneurs": {
    "intro": "Retrouvez les offres référencées auprès des prestataires de services aux entreprises et entrepreneurs.",
    "tip": "Comparez les services inclus, les frais récurrents et les modalités de résiliation indépendamment de l’avantage commercial.",
    "question": "Une souscription au nom d’une entreprise est-elle éligible ?",
    "answer": "Cela dépend du type de compte, de la formule choisie et des conditions de l’offre."
  },
  "formation-langues-soutien-scolaire": {
    "intro": "Comparez les offres de cashback référencées sur les services de formation, applications de langues et soutien scolaire.",
    "tip": "Comparez le programme, la durée d’accès, les conditions de renouvellement et les éventuels frais supplémentaires.",
    "question": "Les abonnements de formation renouvelés sont-ils éligibles ?",
    "answer": "Certaines offres sont réservées à la première inscription ou souscription."
  },
  "livraison-demenagement-stockage": {
    "intro": "Retrouvez les offres de cashback référencées sur les services de livraison, déménagement et stockage.",
    "tip": "Comparez le volume, la distance, la durée de stockage et les prestations effectivement incluses.",
    "question": "Une option d’emballage est-elle comptabilisée ?",
    "answer": "Les options et frais supplémentaires peuvent être exclus de la base de calcul."
  },
  "immobilier-services-a-domicile": {
    "intro": "Retrouvez les offres référencées pour les services liés à l’habitat, à l’immobilier et aux prestations à domicile.",
    "tip": "Comparez les devis, la nature des prestations, les engagements et les modalités de décision avant tout paiement.",
    "question": "La simple demande de devis donne-t-elle droit à une récompense ?",
    "answer": "Cela dépend de l’offre : certaines nécessitent une prestation réalisée et validée."
  },
  "rencontres-autres-services-aux-particuliers": {
    "intro": "Retrouvez les offres promotionnelles référencées pour les abonnements et services aux particuliers.",
    "tip": "Vérifiez les services inclus, les règles de confidentialité, le prix du renouvellement et la facilité de résiliation.",
    "question": "Un essai gratuit est-il éligible ?",
    "answer": "Certaines offres exigent un abonnement payant ; consultez les conditions."
  },
  "maillots-de-bain": {
    "intro": "Comparez les offres de cashback sur les maillots de bain, bikinis et vêtements de plage.",
    "tip": "Comparez les tailles et les pièces vendues séparément, ainsi que les modalités de retour spécifiques.",
    "question": "Les ensembles de plage sont-ils éligibles ?",
    "answer": "Vérifiez les exclusions des lots, marques et opérations promotionnelles."
  },
  "mode-de-luxe": {
    "intro": "Retrouvez les offres de cashback auprès des boutiques de mode de luxe et créateurs référencés.",
    "tip": "Comparez la référence, les matières, la provenance et les conditions de retour ; les taux peuvent varier selon les marques.",
    "question": "Les marques de créateurs sont-elles toujours admissibles ?",
    "answer": "Certaines marques et collections font l’objet d’exclusions propres à l’offre."
  },
  "mode-ethique-seconde-main": {
    "intro": "Comparez les offres de cashback sur les enseignes de mode éthique et de vêtements de seconde main.",
    "tip": "Vérifiez les informations sur les matières, l’état de l’article et la politique de retour, indépendamment du taux.",
    "question": "Les vêtements d’occasion sont-ils éligibles ?",
    "answer": "Cela dépend du vendeur, du type d’achat et des conditions de la plateforme."
  },
  "mode-specialisee-vetements-professionnels": {
    "intro": "Retrouvez les offres de cashback des boutiques de vêtements spécialisés et tenues professionnelles.",
    "tip": "Vérifiez les tailles, caractéristiques et exigences professionnelles applicables avant de comparer les tarifs.",
    "question": "Un achat de tenue professionnelle est-il admissible ?",
    "answer": "Vérifiez si les commandes professionnelles et références concernées sont couvertes."
  },
  "composants-accessoires-informatiques": {
    "intro": "Comparez les offres de cashback sur les composants informatiques, périphériques et accessoires de PC.",
    "tip": "Comparez les références et compatibilités matérielles exactes, en tenant compte des accessoires nécessaires.",
    "question": "Le cashback s’applique-t-il aux composants en précommande ?",
    "answer": "Les nouveautés et précommandes peuvent être exclues ; vérifiez l’offre."
  },
  "photo-video-drones": {
    "intro": "Retrouvez les offres de cashback sur les appareils photo, matériel vidéo, drones et accessoires.",
    "tip": "Comparez le modèle avec ses objectifs, batteries et accessoires inclus, ainsi que la garantie.",
    "question": "Un kit photo ou drone est-il éligible ?",
    "answer": "L’offre peut exclure certains kits, marques ou références récentes."
  },
  "maison-connectee-domotique": {
    "intro": "Comparez les offres de cashback sur les équipements de domotique, objets connectés et accessoires pour la maison.",
    "tip": "Vérifiez la compatibilité des protocoles et des équipements, les éventuels abonnements et les accessoires indispensables.",
    "question": "Les abonnements associés aux équipements sont-ils inclus ?",
    "answer": "Ils peuvent faire l’objet de conditions séparées ou être exclus de l’offre."
  },
  "imprimantes-consommables": {
    "intro": "Retrouvez les offres de cashback sur les imprimantes, scanners, cartouches et toners.",
    "tip": "Comparez le coût de l’appareil avec celui des consommables compatibles et le volume d’usage prévu.",
    "question": "Les cartouches et toners donnent-ils droit au cashback ?",
    "answer": "Les consommables peuvent bénéficier de conditions distinctes de celles des imprimantes."
  },
  "jeux-d-exterieur": {
    "intro": "Comparez les offres de cashback sur les portiques, trampolines, jeux de jardin et autres jouets d’extérieur.",
    "tip": "Vérifiez les dimensions, recommandations d’âge, l’espace nécessaire et le contenu du colis avant d’acheter.",
    "question": "La livraison des jeux volumineux est-elle incluse ?",
    "answer": "Les frais de transport peuvent être exclus de la base de calcul du cashback."
  },
  "couches-alimentation-soins-bebe": {
    "intro": "Retrouvez les offres de cashback des boutiques de couches, articles d’hygiène et alimentation pour bébé.",
    "tip": "Comparez le prix à l’unité et les modalités de livraison ou d’abonnement, en choisissant les produits indépendamment du cashback.",
    "question": "Les commandes récurrentes de couches sont-elles éligibles ?",
    "answer": "L’offre peut être limitée à une première commande ou exclure les abonnements."
  },
  "chambre-mobilier-enfant": {
    "intro": "Comparez les offres de cashback sur les meubles, rangements et accessoires de chambre d’enfant.",
    "tip": "Vérifiez les dimensions, l’âge recommandé, les caractéristiques du mobilier et les frais de livraison ou montage.",
    "question": "Une chambre complète achetée en lot est-elle éligible ?",
    "answer": "Vérifiez les conditions relatives aux offres groupées et services optionnels."
  },
  "fournitures-scolaires-activites-enfants": {
    "intro": "Comparez les offres de cashback sur les fournitures scolaires, cartables et matériel pour activités d’enfants.",
    "tip": "Comparez le prix du panier complet en tenant compte des quantités, lots et frais d’expédition, notamment à la rentrée.",
    "question": "Les lots de fournitures sont-ils concernés ?",
    "answer": "Cela dépend des références incluses et des exclusions des opérations de rentrée."
  }
};

export function getCategoryEditorial(slug: string | null): CategoryEditorial | undefined {
  return slug && Object.prototype.hasOwnProperty.call(content, slug) ? content[slug] : undefined;
}
