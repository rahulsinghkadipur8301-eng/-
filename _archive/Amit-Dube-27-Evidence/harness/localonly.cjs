const net=require('node:net'),connect=net.Socket.prototype.connect;
net.Socket.prototype.connect=function(...args){
 let a=args[0];if(Array.isArray(a))a=a[0]
 const host=typeof a==='object'?a.host:args[1]
 if(host!=='127.0.0.1' && host!=='::1' && host!=='localhost')throw Error('Lab blocks non-loopback connections')
 return connect.apply(this,args)
}
