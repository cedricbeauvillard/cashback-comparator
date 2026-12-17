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
  }
};

export function getCategoryEditorial(slug: string | null): CategoryEditorial | undefined {
  return slug && Object.prototype.hasOwnProperty.call(content, slug) ? content[slug] : undefined;
}
