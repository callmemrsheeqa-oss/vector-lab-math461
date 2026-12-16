import numpy as np,json,sklearn
from sklearn.datasets import load_iris, load_wine, load_digits,make_swiss_roll
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.manifold import MDS, Isomap,LocallyLinearEmbedding
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import confusion_matrix
from pathlib import Path
data=[]
for loader in (load_iris,load_wine,load_digits):
 d=loader()
 X,y=d.data,d.target
 a,b=train_test_split(np.arange(len(y)),test_size=.25,random_state=42,stratify=y)
 s=StandardScaler().fit(X[a])
 models={}
 for name,m in [('3-NN',KNeighborsClassifier(3)),('7-NN',KNeighborsClassifier(7)),('Tree',DecisionTreeClassifier(max_depth=5,random_state=42)),('Gaussian NB',GaussianNB())]:
  m.fit(s.transform(X[a]),y[a])
  p=m.predict(s.transform(X[b]))
  models[name]=dict(matrix=confusion_matrix(y[b],p).tolist(),pred=p.tolist())
 data.append(dict(x=X.tolist(),y=y.tolist(),train=a.tolist(),test=b.tolist(),labels=d.target_names.tolist(),features=list(d.feature_names),models=models))
X,t=make_swiss_roll(180,random_state=7)
maps={'Roll':X.tolist()}
for k in [6,12]:
 for n,m in [('Isomap',Isomap(n_neighbors=k)),('LLE',LocallyLinearEmbedding(n_neighbors=k,random_state=2))]:
  maps[n+str(k)]=m.fit_transform(X).round(5).tolist()
maps['MDS']=MDS(n_init=1,random_state=3).fit_transform(X).round(5).tolist()
Path(__file__).with_name('data.js').write_text('const datasets='+json.dumps(data)+';const maps='+json.dumps(maps))
print(sklearn.__version__,[d['models']['3-NN']['matrix'] for d in data])
