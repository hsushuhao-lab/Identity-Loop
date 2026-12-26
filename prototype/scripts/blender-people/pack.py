# The CC0 MakeHuman data as npm's ara3d-data packs it: BODY_DATA is its assets folder, WORK a folder for what is made on the way.
import gzip,json,os,struct,numpy as np
A=os.path.join(os.environ['BODY_DATA'],'');OUT=os.path.join(os.environ.get('WORK','.'),'');HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'');GAME=os.path.abspath(HERE+'../..')+'/'
def read(name):
    b=gzip.decompress(open(A+name,'rb').read());assert b[:4]==b'MHP1'
    n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;o+=(-o)%4
    T={'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1','Uint16Array':'<u2','Int16Array':'<i2','Int32Array':'<i4','Int8Array':'i1'}
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']).copy() for a in h['arrays']}
