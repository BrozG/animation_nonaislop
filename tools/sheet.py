import cv2,sys,glob,numpy as np
out,cols,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sorted(sys.argv[4:]);I=[]
for f in fs:
    i=cv2.imread(f);i=cv2.resize(i,(int(h*i.shape[1]/i.shape[0]),h),interpolation=cv2.INTER_AREA);cv2.putText(i,f.split('/')[-1][:-4],(6,h-8),0,.6,(0,0,0),4);cv2.putText(i,f.split('/')[-1][:-4],(6,h-8),0,.6,(255,255,255),1);I.append(i)
while len(I)%cols:I.append(np.zeros_like(I[0]))
cv2.imwrite(out,np.vstack([np.hstack(I[k:k+cols]) for k in range(0,len(I),cols)]))
