package com.iplauction;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import com.fasterxml.jackson.databind.ObjectMapper;
class RoomStoreTest {
 @Test void restartPreservesAcceptedBidAndPausesAuction(){
  var jdbc=new JdbcTemplate(new DriverManagerDataSource("jdbc:h2:mem:recovery;DB_CLOSE_DELAY=-1","sa",""));
  var json=new ObjectMapper();
  Engine e=new RoomStore(jdbc,json).load();var room=e.create("secret123");String code=(String)room.get("code"),admin=(String)room.get("token");String token=null;
  for(String team:Engine.TEAMS.subList(0,3)){String t=(String)e.join(code,"secret123",team,team).get("token");e.approve(code,admin,team,true);e.ready(code,t);if(token==null)token=t;}
  e.control(code,admin,"start");int amount=(int)e.state(code,admin).get("next");e.bid(code,token,0,amount);
  assertFalse(jdbc.queryForObject("SELECT snapshot FROM auction_room WHERE code=?",String.class,code).contains("secret123"));
  Engine recovered=new RoomStore(jdbc,json).load();var s=recovered.state(code,token);
  assertEquals("PAUSED",s.get("status"));assertEquals(amount,s.get("price"));assertEquals("CSK",s.get("leader"));assertEquals(false,s.get("canBid"));
  recovered.control(code,admin,"resume");assertEquals("RUNNING",recovered.state(code,admin).get("status"));
 }
}
