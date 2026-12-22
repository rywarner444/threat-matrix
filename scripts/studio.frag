#version 300 es
precision highp float;
out vec4 pixel;

// A neutral material sample, viewed slightly from above. Distances are in studio units.
vec2 scene(vec3 p) {
    float r = length(p.xy);
    vec2 q = abs(vec2(r-.613,p.z+.012)) - vec2(.058,.023);
    float housing = length(max(q,0.)) + min(max(q.x,q.y),0.) - .153;
    housing=max(housing,.014-length(vec2(r-.72,p.z-.151)));
    float lip = length(vec2(r-.561,p.z-.153))-.031;
    float ball = length(p-vec3(0,0,.095))-.492;
    vec2 hit = housing < lip ? vec2(housing,1) : vec2(lip,2);
    return ball < hit.x ? vec2(ball,3) : hit;
}
vec3 normal(vec3 p) {
    vec2 e=vec2(.0005,0);
    return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,
                          scene(p+e.yxy).x-scene(p-e.yxy).x,
                          scene(p+e.yyx).x-scene(p-e.yyx).x));
}
vec3 studio(vec3 d) {
    float strip = smoothstep(.94,.995,dot(d,normalize(vec3(-.6,.7,.42))));
    float fill = smoothstep(.65,.98,d.y);
    float edge = smoothstep(.88,.96,d.x);
    float floorLight = smoothstep(-.48,-.42,d.y)*(1.-smoothstep(-.42,-.24,d.y));
    return vec3(.026,.046,.098)+vec3(.52,.73,1.)*(fill+.8*floorLight)
           +vec3(1.,.85,.58)*edge+vec3(2.8)*strip;
}
void main(){
    vec2 uv=gl_FragCoord.xy/512.-1.;
    vec3 view=normalize(vec3(0,.59,1));
    vec3 p=vec3(uv.x,uv.y*view.z,-uv.y*view.y)+view*2.;
    vec2 hit;
    for(int i=0;i<96;i++){
        hit=scene(p);
        if(hit.x<.0002 || hit.x>3.) break;
        p-=view*hit.x;
    }
    if(hit.x>=.0002){ pixel=vec4(0); return; }
    vec3 n=normal(p);
    vec3 refl=studio(reflect(-view,n));
    float ao=clamp(scene(p+.12*n).x/.12,.19,1.);
    float key=max(0.,dot(n,normalize(vec3(-.6,.8,.3))));
    float rim=pow(1.-clamp(dot(n,view),0.,1.),3.);
    vec3 color=refl*(.78+rim)+vec3(.12,.16,.21)*key;
    color*=.52+.48*smoothstep(-.75,.75,p.y-p.x*.45);
    if(hit.y==2.) color*=vec3(1.6,.78,.22);
    if(hit.y==3.){
        float glow=pow(max(0.,dot(n,normalize(vec3(.22,-.82,.58)))),4.);
        color=vec3(.005,.048,.26)*(.27+key)+vec3(.01,.66,1.45)*glow
              +refl*(.17+.8*rim)+vec3(.06,.45,.7)*rim;
    }
    pixel=vec4(pow(color*ao,vec3(1./2.2)),1.);
}
