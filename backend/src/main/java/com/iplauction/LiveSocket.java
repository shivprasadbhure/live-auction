package com.iplauction;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;
@Configuration @EnableWebSocket
public class LiveSocket implements WebSocketConfigurer {
 private final Engine engine; private final ObjectMapper mapper;
 private final Map<WebSocketSession,Subscription> clients=new ConcurrentHashMap<>();
 record Subscription(String code,String token){}
 public LiveSocket(Engine e,ObjectMapper m){engine=e;mapper=m;}
 public void registerWebSocketHandlers(WebSocketHandlerRegistry registry){registry.addHandler(new TextWebSocketHandler(){
 @Override protected void handleTextMessage(WebSocketSession session,TextMessage message)throws Exception {try{Subscription sub=mapper.readValue(message.getPayload(),Subscription.class);engine.state(sub.code(),sub.token());clients.put(session,sub);}catch(Exception ex){session.close(CloseStatus.POLICY_VIOLATION);}}
 @Override public void afterConnectionClosed(WebSocketSession session,CloseStatus status){clients.remove(session);}
 },"/live");}
 @Scheduled(fixedDelay=250) public void broadcast(){clients.forEach((s,sub)->{try{if(!s.isOpen()){clients.remove(s);return;}s.sendMessage(new TextMessage(mapper.writeValueAsString(engine.state(sub.code(),sub.token()))));}catch(Exception ex){clients.remove(s);try{s.close();}catch(Exception ignored){}}});}
}
