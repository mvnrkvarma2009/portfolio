uniform float aperture;
uniform float explode;
uniform float sweep;
varying vec2 bladeUV;
varying float softLight;
void main(){
 float offsetAngle=float(gl_InstanceID)*.5235987756;
 bladeUV=uv;
 float inner=mix(.002,.637,aperture);
 float radius=mix(inner,.875,uv.y);
 // The curved leading edge slides underneath its neighbour.
 float angle=offsetAngle+(uv.x-.5)*.531+(1.-uv.y)*(.61+.54*(1.-aperture))+.14*sin(uv.y*3.14159);
 float z=.008+.042*uv.x+.008*sin(uv.y*3.14);
 vec3 p=vec3(radius*cos(angle),radius*sin(angle),z);
 p.xy+=explode*.055*vec2(cos(offsetAngle),sin(offsetAngle));
 p.z+=explode*(.025*cos(offsetAngle*3.));
 softLight=.5+.5*cos(2.*angle+sweep+uv.x*.65-uv.y*.7);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
