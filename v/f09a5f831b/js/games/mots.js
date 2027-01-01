/* L'Intrus : paires de mots proches. La Bombe : catégories. Le Bac : lettres et catégories. */
export const PAIRES=`Crêpe/Gaufre,Chat/Tigre,Plage/Piscine,Café/Thé,Guitare/Violon,Vélo/Trottinette,Père Noël/Saint Nicolas,Pizza/Quiche,Avion/Hélicoptère,Montagne/Colline,
Football/Rugby,Cinéma/Théâtre,Chocolat/Caramel,Lune/Soleil,Pirate/Corsaire,Roi/Président,Fourchette/Cuillère,Canapé/Fauteuil,Pluie/Neige,Loup/Renard,
Médecin/Infirmier,Boulanger/Pâtissier,Train/Métro,Glace/Sorbet,Pull/Manteau,Bottes/Baskets,Fraise/Framboise,Citron/Orange,Carotte/Radis,Vampire/Zombie,
Sorcière/Fée,Dragon/Dinosaure,Requin/Dauphin,Abeille/Guêpe,Papillon/Libellule,Grenouille/Crapaud,Lapin/Hamster,Cheval/Âne,Poule/Canard,Aigle/Hibou,
Lit/Hamac,Oreiller/Couette,Douche/Bain,Savon/Shampoing,Brosse/Peigne,Miroir/Fenêtre,Porte/Portail,Clé/Cadenas,Ascenseur/Escalier,Château/Palais,
Camping/Hôtel,Forêt/Jungle,Rivière/Lac,Île/Désert,Volcan/Geyser,Tente/Cabane,Sac à dos/Valise,Lunettes/Jumelles,Casquette/Bonnet,Gants/Moufles,
Bague/Bracelet,Montre/Réveil,Livre/Magazine,Stylo/Crayon,Gomme/Effaceur,Ordinateur/Tablette,Téléphone/Talkie-walkie,Télévision/Radio,Photo/Dessin,Selfie/Portrait,
Karaoké/Concert,Piano/Accordéon,Batterie/Tambour,Danse/Gymnastique,Yoga/Sieste,Judo/Boxe,Tennis/Badminton,Ski/Luge,Patinoire/Toboggan,Marathon/Randonnée,
Mariage/Anniversaire,Halloween/Carnaval,Noël/Pâques,Feu d'artifice/Orage,Ballon/Bulle,Magicien/Clown,Cirque/Zoo,Manège/Balançoire,Poupée/Peluche,Puzzle/Lego,
Échecs/Dames,Cartes/Dominos,Burger/Hot-dog,Frites/Chips,Pâtes/Riz,Soupe/Purée,Fromage/Yaourt,Beurre/Confiture,Miel/Sirop,Pain/Brioche,
Croissant/Pain au chocolat,Tomate/Poivron,Champignon/Truffe,Cornichon/Olive,Sel/Sucre,Ketchup/Mayonnaise,Raclette/Fondue,Barbecue/Pique-nique,Restaurant/Cantine,Cuisinier/Serveur,
Professeur/Élève,Policier/Pompier,Facteur/Livreur,Coiffeur/Maquilleur,Détective/Espion,Astronaute/Pilote,Princesse/Reine,Chevalier/Mousquetaire,Fantôme/Momie,Robot/Extraterrestre`
.replace(/\n/g,'').split(',').map(p=>p.split('/'));

export const CATEGORIES=`Un fruit;Un légume;Un pays d'Europe;Une capitale;Une ville de France;Un animal de la ferme;Un animal de la savane;Un animal marin;Un oiseau;Un insecte;
Un sport;Un sport avec un ballon;Un métier;Un instrument de musique;Une couleur;Une fleur;Un arbre;Un prénom de fille;Un prénom de garçon;Un prénom de quatre lettres;
Un film;Un film d'animation;Une série;Un super-héros;Un méchant de film;Un personnage de Disney;Un personnage de conte;Une chanson en français;Un chanteur ou un groupe;Une marque de voiture;
Une marque de vêtements;Une marque de céréales ou de biscuits;Un dessert;Un fromage;Une boisson;Un parfum de glace;Une garniture de pizza;Une sauce;Une épice ou une herbe;Un plat étranger;
Un bonbon;Un truc qu'on met dans une crêpe;Un ingrédient d'un burger;Un objet de la cuisine;Un objet de la salle de bains;Un objet du bureau;Un outil de bricolage;Un meuble;Un vêtement;Un accessoire de mode;
Une chose qu'on trouve à la plage;Une chose qu'on trouve à la montagne;Une chose qu'on trouve dans un sac;Une chose qu'on trouve dans un frigo;Une chose qu'on trouve dans le ciel;Une chose qui roule;Une chose qui vole;Une chose qui flotte;Une chose ronde;Une chose froide;
Une chose chaude;Une chose molle;Une chose qui pique;Une chose qui sent mauvais;Une chose qui sent bon;Une chose qui fait du bruit;Une chose qui brille;Une chose qu'on perd souvent;Une chose rouge;Une chose verte;
Une chose jaune;Une chose bleue;Une chose noire;Une chose qui se plie;Une chose en bois;Une chose en verre;Une chose qui coûte cher;Une chose minuscule;Une chose plus grande qu'une maison;Une chose qu'on recharge;
Une partie du corps;Une matière à l'école;Une chose qu'on trouve à l'école;Une chose dans une trousse;Un jeu de société;Un jeu vidéo;Un jouet;Un jeu de cour de récré;Un moyen de transport;Une planète ou une étoile;
Un monument;Un pays d'Afrique;Un pays d'Asie;Un pays d'Amérique;Une île;Un fleuve ou une rivière;Une langue;Une région de France;Une grande ville du monde;Un endroit où on fait la queue;
Un endroit où il faut se taire;Un endroit où on a peur;Une fête ou un jour férié;Une chose qu'on fait à Noël;Une chose qu'on fait à un mariage;Une chose qu'on fait en vacances;Une chose qu'on fait le matin;Une chose qu'on fait avant de dormir;Une excuse pour un retard;Un mensonge qu'on dit aux enfants;
Une bêtise d'enfant;Un cadeau raté;Une raison de se disputer en famille;Une chose que disent les parents;Une chose que disent les grands-parents;Une chose que disent les ados;Un gros mot gentil;Un surnom affectueux;Une peur;Un super-pouvoir;
Un mot anglais utilisé en français;Un mot qui commence par CHA;Un mot qui commence par PAR;Un mot qui commence par TRA;Un mot qui commence par BOU;Un mot qui commence par FRI ou FRO;Un mot qui commence par MAN;Un mot qui commence par COU;Un mot qui commence par PRO;Un mot qui commence par SAL;
Un mot qui finit par -TION;Un mot qui finit par -ETTE;Un mot qui finit par -AGE;Un mot qui finit par -EUR;Un mot qui finit par -OIR;Un mot qui finit par -ARD;Un mot qui rime avec « chat »;Un mot qui rime avec « maison »;Un mot qui rime avec « bateau »;Un mot de trois lettres;
Un animal qui commence par la lettre C;Un verbe d'action;Une émotion;Un défaut;Une qualité;Une maladie ou un bobo;Un acteur ou une actrice;Un sportif célèbre;Un personnage historique;Un livre ou une BD`
.replace(/\n/g,'').split(';');

export const LETTRES='ABCDEFGHIJLMNOPRSTUV';
export const BAC=`Prénom,Animal,Ville,Pays,Métier,Fruit ou légume,Objet,Vêtement,Sport,Plat ou dessert,Marque,Célébrité,Film ou série,Chanson,Couleur,Partie du corps,Fleur ou arbre,Personnage de fiction,Dans la cuisine,Dans une valise,À l'école,Qui fait peur,Qui fait du bruit,Adjectif`.split(',');
